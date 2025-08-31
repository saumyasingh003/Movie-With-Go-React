import React, { useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const Create = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    directorFirst: "",
    directorLast: "",
    genre: "",
    release_year: "",
    duration_minutes: "",
    rating: "",
    language: "",
    country: "",
    budget_million_usd: "",
    revenue_million_usd: "",
  });

  const [cast, setCast] = useState([{ firstname: "", lastname: "", role: "" }]);

  // handle input changes for normal fields
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // handle cast changes
  const handleCastChange = (index, e) => {
    const { name, value } = e.target;
    const updatedCast = [...cast];
    updatedCast[index][name] = value;
    setCast(updatedCast);
  };

  // add new cast row
  const addCastMember = () => {
    setCast([...cast, { firstname: "", lastname: "", role: "" }]);
  };

  // remove a cast row
  const removeCastMember = (index) => {
    const updatedCast = cast.filter((_, i) => i !== index);
    setCast(updatedCast);
  };

  // submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    const movie = {
      title: formData.title,
      director: {
        firstname: formData.directorFirst,
        lastname: formData.directorLast,
      },
      genre: formData.genre,
      release_year: parseInt(formData.release_year),
      duration_minutes: parseInt(formData.duration_minutes),
      rating: parseFloat(formData.rating),
      language: formData.language,
      country: formData.country,
      cast: cast.filter(
        (c) => c.firstname.trim() !== "" && c.role.trim() !== ""
      ),
      box_office: {
        budget_million_usd: parseFloat(formData.budget_million_usd),
        revenue_million_usd: parseFloat(formData.revenue_million_usd),
      },
    };

    try {
      const res = await axios.post("http://localhost:8000/movies", movie);

      toast.success(`🎬 Movie "${res.data.title}" added successfully!`);

      // reset form
      setFormData({
        title: "",
        directorFirst: "",
        directorLast: "",
        genre: "",
        release_year: "",
        duration_minutes: "",
        rating: "",
        language: "",
        country: "",
        budget_million_usd: "",
        revenue_million_usd: "",
      });
      setCast([{ firstname: "", lastname: "", role: "" }]);

      // redirect after short delay
      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (error) {
      toast.error("❌ Failed to add movie.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-gray-100 to-gray-200 p-6">
      <Toaster position="top-center" reverseOrder={false} />
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-lg rounded-xl p-8 w-full max-w-3xl space-y-6"
      >
        <h2 className="text-2xl font-bold text-center text-indigo-600">
          🎬 Add New Movie
        </h2>

        {/* Title */}
        <input
          type="text"
          name="title"
          placeholder="Movie Title"
          value={formData.title}
          onChange={handleChange}
          required
          className="w-full border p-2 rounded-lg"
        />

        {/* Director */}
        <div className="grid grid-cols-2 gap-4">
          <input
            type="text"
            name="directorFirst"
            placeholder="Director First Name"
            value={formData.directorFirst}
            onChange={handleChange}
            required
            className="w-full border p-2 rounded-lg"
          />
          <input
            type="text"
            name="directorLast"
            placeholder="Director Last Name"
            value={formData.directorLast}
            onChange={handleChange}
            className="w-full border p-2 rounded-lg"
          />
        </div>

        {/* Genre */}
        <input
          type="text"
          name="genre"
          placeholder="Genre"
          value={formData.genre}
          onChange={handleChange}
          required
          className="w-full border p-2 rounded-lg"
        />

        {/* Year, Duration, Rating */}
        <div className="grid grid-cols-3 gap-4">
          <input
            type="number"
            name="release_year"
            placeholder="Release Year"
            value={formData.release_year}
            onChange={handleChange}
            required
            className="w-full border p-2 rounded-lg"
          />
          <input
            type="number"
            name="duration_minutes"
            placeholder="Duration (min)"
            value={formData.duration_minutes}
            onChange={handleChange}
            required
            className="w-full border p-2 rounded-lg"
          />
          <input
            type="number"
            step="0.1"
            name="rating"
            placeholder="Rating"
            value={formData.rating}
            onChange={handleChange}
            required
            className="w-full border p-2 rounded-lg"
          />
        </div>

        {/* Language & Country */}
        <div className="grid grid-cols-2 gap-4">
          <input
            type="text"
            name="language"
            placeholder="Language"
            value={formData.language}
            onChange={handleChange}
            required
            className="w-full border p-2 rounded-lg"
          />
          <input
            type="text"
            name="country"
            placeholder="Country"
            value={formData.country}
            onChange={handleChange}
            required
            className="w-full border p-2 rounded-lg"
          />
        </div>

        {/* Cast */}
        <div>
          <h3 className="text-lg font-semibold">🎭 Cast Members</h3>
          {cast.map((member, index) => (
            <div key={index} className="grid grid-cols-3 gap-4 mt-2">
              <input
                type="text"
                name="firstname"
                placeholder="First Name"
                value={member.firstname}
                onChange={(e) => handleCastChange(index, e)}
                className="w-full border p-2 rounded-lg"
              />
              <input
                type="text"
                name="lastname"
                placeholder="Last Name"
                value={member.lastname}
                onChange={(e) => handleCastChange(index, e)}
                className="w-full border p-2 rounded-lg"
              />
              <input
                type="text"
                name="role"
                placeholder="Role"
                value={member.role}
                onChange={(e) => handleCastChange(index, e)}
                className="w-full border p-2 rounded-lg"
              />
              <button
                type="button"
                onClick={() => removeCastMember(index)}
                className="col-span-3 text-red-500 text-sm"
              >
                ❌ Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addCastMember}
            className="mt-2 px-3 py-1 bg-gray-200 text-black rounded-lg"
          >
            ➕ Add Cast Member
          </button>
        </div>

        {/* Box Office */}
        <div className="grid grid-cols-2 gap-4">
          <input
            type="number"
            name="budget_million_usd"
            placeholder="Budget (M USD)"
            value={formData.budget_million_usd}
            onChange={handleChange}
            className="w-full border p-2 rounded-lg"
          />
          <input
            type="number"
            name="revenue_million_usd"
            placeholder="Revenue (M USD)"
            value={formData.revenue_million_usd}
            onChange={handleChange}
            className="w-full border p-2 rounded-lg"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-indigo-600 text-black py-2 rounded-lg hover:bg-indigo-800 transition"
        >
          🎬 Add Movie
        </button>
      </form>
    </div>
  );
};

export default Create;
