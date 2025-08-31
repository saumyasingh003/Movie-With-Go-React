import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-hot-toast";

const Update = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    isbn: "",
    genre: "",
    release_year: "",
    duration_minutes: "",
    rating: "",
    language: "",
    country: "",
    director: { firstname: "", lastname: "" },
    box_office: { budget_million_usd: "", revenue_million_usd: "" },
    cast: [{ firstname: "", lastname: "", role: "" }],
  });
  const [loading, setLoading] = useState(true);

  // Fetch existing movie details
  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const res = await axios.get(`http://localhost:8000/movies/${id}`);
        setFormData({
          title: res.data.title || "",
          isbn: res.data.isbn || "",
          genre: res.data.genre || "",
          release_year: res.data.release_year || "",
          duration_minutes: res.data.duration_minutes || "",
          rating: res.data.rating || "",
          language: res.data.language || "",
          country: res.data.country || "",
          director: res.data.director || { firstname: "", lastname: "" },
          box_office:
            res.data.box_office || {
              budget_million_usd: "",
              revenue_million_usd: "",
            },
          cast:
            res.data.cast && res.data.cast.length > 0
              ? res.data.cast
              : [{ firstname: "", lastname: "", role: "" }],
        });
        setLoading(false);
      } catch (err) {
        toast.error("Failed to fetch movie details");
        setLoading(false);
      }
    };
    fetchMovie();
  }, [id]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes("director.")) {
      const key = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        director: { ...prev.director, [key]: value },
      }));
    } else if (name.includes("box_office.")) {
      const key = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        box_office: { ...prev.box_office, [key]: value },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Handle cast input
  const handleCastChange = (index, e) => {
    const { name, value } = e.target;
    const updatedCast = [...formData.cast];
    updatedCast[index][name] = value;
    setFormData((prev) => ({ ...prev, cast: updatedCast }));
  };

  // Add a new cast member
  const addCastMember = () => {
    setFormData((prev) => ({
      ...prev,
      cast: [...prev.cast, { firstname: "", lastname: "", role: "" }],
    }));
  };

  // Submit updated movie
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:8000/movies/${id}`, formData);
      toast.success("🎉 Movie updated successfully");
      navigate("/");
    } catch (err) {
      console.error("Update error:", err);
      toast.error("❌ Failed to update movie");
    }
  };

  if (loading) return <div className="text-center mt-10">Loading...</div>;

  return (
    <div className="w-full min-h-screen flex justify-center items-center bg-gray-100 p-8">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-4xl bg-white shadow-lg rounded-lg p-10"
      >
        <h1 className="text-4xl font-bold mb-8 text-center text-indigo-700">
          ✏️ Update Movie
        </h1>

        {/* Title & ISBN */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <input
            type="text"
            name="title"
            placeholder="Title"
            value={formData.title}
            onChange={handleChange}
            className="p-3 border rounded-lg w-full"
            required
          />
          <input
            type="text"
            name="isbn"
            placeholder="ISBN"
            value={formData.isbn}
            onChange={handleChange}
            className="p-3 border rounded-lg w-full"
            required
          />
        </div>

        {/* Genre, Release Year, Duration, Rating, Language, Country */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <input
            type="text"
            name="genre"
            placeholder="Genre"
            value={formData.genre}
            onChange={handleChange}
            className="p-3 border rounded-lg w-full"
            required
          />
          <input
            type="number"
            name="release_year"
            placeholder="Release Year"
            value={formData.release_year}
            onChange={handleChange}
            className="p-3 border rounded-lg w-full"
            required
          />
          <input
            type="number"
            name="duration_minutes"
            placeholder="Duration (minutes)"
            value={formData.duration_minutes}
            onChange={handleChange}
            className="p-3 border rounded-lg w-full"
            required
          />
          <input
            type="number"
            step="0.1"
            name="rating"
            placeholder="Rating"
            value={formData.rating}
            onChange={handleChange}
            className="p-3 border rounded-lg w-full"
            required
          />
          <input
            type="text"
            name="language"
            placeholder="Language"
            value={formData.language}
            onChange={handleChange}
            className="p-3 border rounded-lg w-full"
            required
          />
          <input
            type="text"
            name="country"
            placeholder="Country"
            value={formData.country}
            onChange={handleChange}
            className="p-3 border rounded-lg w-full"
            required
          />
        </div>

        {/* Director */}
        <h2 className="text-2xl font-semibold mt-8 mb-4">🎬 Director</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <input
            type="text"
            name="director.firstname"
            placeholder="First Name"
            value={formData.director.firstname}
            onChange={handleChange}
            className="p-3 border rounded-lg w-full"
            required
          />
          <input
            type="text"
            name="director.lastname"
            placeholder="Last Name"
            value={formData.director.lastname}
            onChange={handleChange}
            className="p-3 border rounded-lg w-full"
            required
          />
        </div>

        {/* Box Office */}
        <h2 className="text-2xl font-semibold mt-8 mb-4">💰 Box Office</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <input
            type="number"
            name="box_office.budget_million_usd"
            placeholder="Budget (M USD)"
            value={formData.box_office.budget_million_usd}
            onChange={handleChange}
            className="p-3 border rounded-lg w-full"
          />
          <input
            type="number"
            name="box_office.revenue_million_usd"
            placeholder="Revenue (M USD)"
            value={formData.box_office.revenue_million_usd}
            onChange={handleChange}
            className="p-3 border rounded-lg w-full"
          />
        </div>

        {/* Cast */}
        <h2 className="text-2xl font-semibold mt-8 mb-4">🎭 Cast</h2>
        {formData.cast.map((member, index) => (
          <div
            key={index}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4"
          >
            <input
              type="text"
              name="firstname"
              placeholder="First Name"
              value={member.firstname}
              onChange={(e) => handleCastChange(index, e)}
              className="p-3 border rounded-lg w-full"
              required
            />
            <input
              type="text"
              name="lastname"
              placeholder="Last Name"
              value={member.lastname}
              onChange={(e) => handleCastChange(index, e)}
              className="p-3 border rounded-lg w-full"
              required
            />
            <input
              type="text"
              name="role"
              placeholder="Role"
              value={member.role}
              onChange={(e) => handleCastChange(index, e)}
              className="p-3 border rounded-lg w-full"
              required
            />
          </div>
        ))}
        <button
          type="button"
          onClick={addCastMember}
          className="mt-2 mb-6 px-4 py-2 !bg-gray-400 text-white rounded-lg hover:bg-gray-500 transition"
        >
          ➕ Add Cast Member
        </button>

        {/* Submit */}
        <button
          type="submit"
          className="w-full py-3 mt-6 !bg-green-600 text-white rounded-lg text-lg font-semibold hover:bg-green-700 transition"
        >
          ✅ Update Movie
        </button>
      </form>
    </div>
  );
};

export default Update;
