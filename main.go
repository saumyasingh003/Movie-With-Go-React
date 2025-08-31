package main

import (
	"context"
	"fmt"
	"log"
	"math/rand"
	"os"
	"strconv"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/joho/godotenv"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

type Movie struct {
	ID          int          `json:"id"`
	Isbn        string       `json:"isbn"`
	Title       string       `json:"title"`
	Director    *Director    `json:"director"`
	Genre       string       `json:"genre"`
	ReleaseYear int          `json:"release_year"`
	DurationMin int          `json:"duration_minutes"`
	Rating      float64      `json:"rating"`
	Cast        []CastMember `json:"cast"`
	Language    string       `json:"language"`
	Country     string       `json:"country"`
	BoxOffice   *BoxOffice   `json:"box_office"`
}

type CastMember struct {
	FirstName string `json:"firstname"`
	LastName  string `json:"lastname"`
	Role      string `json:"role"`
}

type BoxOffice struct {
	BudgetMillionUSD  float64 `json:"budget_million_usd"`
	RevenueMillionUSD float64 `json:"revenue_million_usd"`
}

type Director struct {
	FirstName string `json:"firstname"`
	LastName  string `json:"lastname"`
}

var collection *mongo.Collection

func main() {
	rand.Seed(time.Now().UnixNano())
	err := godotenv.Load(".env")
	if err != nil {
		log.Fatal("Error loading .env file:", err)
	}

	MONGODB_URI := os.Getenv("MONGODB_URI")
	clientOptions := options.Client().ApplyURI(MONGODB_URI)
	client, err := mongo.Connect(context.Background(), clientOptions)
	if err != nil {
		log.Fatal(err)
	}
	err = client.Ping(context.Background(), nil)
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println("Connected to MONGODB ATLAS")

	collection = client.Database("golang_db").Collection("movies")
	app := fiber.New()

	// Enable CORS for all origins (for development)
	app.Use(cors.New())

	app.Get("/movies", getMovies)
	app.Get("/movies/:id", getMovie)
	app.Post("/movies", createMovie)
	app.Put("/movies/:id", updateMovie)
	app.Delete("/movies/:id", deleteMovie)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8000"
	}
	log.Fatal(app.Listen(":" + port))
}

func getMovies(c *fiber.Ctx) error {
	ctx := context.Background()
	cursor, err := collection.Find(ctx, map[string]interface{}{})
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to fetch movies"})
	}
	defer cursor.Close(ctx)
	var movies []Movie
	for cursor.Next(ctx) {
		var movie Movie
		if err := cursor.Decode(&movie); err != nil {
			return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to decode movie"})
		}
		movies = append(movies, movie)
	}
	return c.JSON(movies)
}

func getMovie(c *fiber.Ctx) error {
	id := c.Params("id")
	intID, err := strconv.Atoi(id)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid movie ID"})
	}
	var movie Movie
	err = collection.FindOne(context.Background(), map[string]interface{}{"id": intID}).Decode(&movie)
	if err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Movie not found"})
	}
	return c.JSON(movie)
}

func createMovie(c *fiber.Ctx) error {
	var movie Movie
	if err := c.BodyParser(&movie); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid JSON"})
	}
	movie.ID = rand.Intn(1000000000) // Random int ID
	_, err := collection.InsertOne(context.Background(), movie)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to create movie"})
	}
	return c.Status(fiber.StatusCreated).JSON(movie)
}

func updateMovie(c *fiber.Ctx) error {
	id := c.Params("id")
	intID, err := strconv.Atoi(id)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid movie ID"})
	}
	var movie Movie
	if err := c.BodyParser(&movie); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid JSON"})
	}
	movie.ID = intID
	res, err := collection.ReplaceOne(context.Background(), map[string]interface{}{"id": intID}, movie)
	if err != nil || res.MatchedCount == 0 {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Movie not found or update failed"})
	}
	return c.JSON(movie)
}

func deleteMovie(c *fiber.Ctx) error {
	id := c.Params("id")
	intID, err := strconv.Atoi(id)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid movie ID"})
	}
	res, err := collection.DeleteOne(context.Background(), map[string]interface{}{"id": intID})
	if err != nil || res.DeletedCount == 0 {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Movie not found or delete failed"})
	}
	return c.SendStatus(fiber.StatusNoContent)
}
