import axios from 'axios';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Film, Clock, Star, Globe, MapPin, Users, DollarSign, Clapperboard, Plus, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const fetchMovies = async () => {
  const res = await axios.get('http://localhost:8000/movies');
  return res.data;
};

const deleteMovie = async (id) => {
  await axios.delete(`http://localhost:8000/movies/${id}`);
};

const Home = () => {
  const queryClient = useQueryClient();

  const { data: movies = [], isLoading, isError, error } = useQuery({
    queryKey: ['movies'],
    queryFn: fetchMovies,
  });

  const mutation = useMutation({
    mutationFn: deleteMovie,
    onSuccess: () => {
      queryClient.invalidateQueries(['movies']);
      toast.success('✅ Movie deleted successfully!', {
        duration: 4000,
        style: {
          border: '2px solid #22c55e',
          padding: '16px',
          color: '#166534',
          fontWeight: 'bold',
          fontSize: '1.2rem',
          background: '#f0fdf4',
        },
        icon: '🗑️',
      });
    },
    onError: () => {
      toast.error('❌ Failed to delete movie', {
        duration: 4000,
        style: {
          border: '2px solid #ef4444',
          padding: '16px',
          color: '#991b1b',
          fontWeight: 'bold',
          fontSize: '1.2rem',
          background: '#fef2f2',
        },
        icon: '⚠️',
      });
    },
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-100 to-gray-200 py-10 px-4">
      <div className="flex items-center justify-center gap-4 mb-10">
        <h1 className="text-5xl font-extrabold text-indigo-700">
          🎬 All Movies
        </h1>
        <Link
          to="/create"
          className="mt-2 ml-20 flex items-center gap-2 px-6 py-3 bg-gray-400 !text-white rounded-xl shadow transition"
        >
          <Plus className="w-5 h-5" /> Add
        </Link>
      </div>

      {isLoading && <p className="text-center mt-4 text-lg">⏳ Loading...</p>}
      {isError && (
        <p className="text-center text-red-500 mt-4 font-semibold">
          ❌ {error.message}
        </p>
      )}

      {/* Grid with 3 columns */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 px-2">
        {movies.length === 0 && !isLoading && (
          <p className="text-center col-span-full text-lg">📭 No movies found.</p>
        )}

        {movies.map((movie) => (
          <div
            key={movie.id || movie._id}
            className="bg-white border border-gray-200 rounded-2xl shadow-lg hover:shadow-xl transition p-6 flex flex-col"
          >
            {/* Movie Header */}
            <h2 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
              <Film className="w-6 h-6 text-indigo-600" />
              {movie.title}
            </h2>
            <span className="text-sm text-gray-500 mb-4">
              🎞️ {movie.release_year}
            </span>

            {/* Info */}
            <div className="space-y-3 flex-1">
              <div className="flex items-center gap-2">
                <Clapperboard className="w-5 h-5 text-purple-600" />
                <p><strong>Genre:</strong> {movie.genre}</p>
              </div>

              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-rose-600" />
                <p><strong>Duration:</strong> {movie.duration_minutes} min</p>
              </div>

              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500" />
                <p><strong>Rating:</strong> {movie.rating} ⭐</p>
              </div>

              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-green-600" />
                <p><strong>Language:</strong> {movie.language}</p>
              </div>

              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-red-600" />
                <p><strong>Country:</strong> {movie.country}</p>
              </div>

              {movie.director && (
                <div className="flex items-center gap-2">
                  <Clapperboard className="w-5 h-5 text-indigo-600" />
                  <p>
                    <strong>Director:</strong> {movie.director.firstname} {movie.director.lastname}
                  </p>
                </div>
              )}

              {movie.box_office && (
                <div className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-emerald-600" />
                  <p>
                    <strong>Box Office:</strong> 💰 Budget ${movie.box_office.budget_million_usd}M | Revenue ${movie.box_office.revenue_million_usd}M
                  </p>
                </div>
              )}
            </div>

            {/* Cast */}
            {movie.cast && movie.cast.length > 0 && (
              <div className="mt-4 border-t pt-4">
                <h3 className="font-semibold flex items-center gap-2 mb-2 text-gray-700">
                  <Users className="w-5 h-5 text-pink-600" /> Cast
                </h3>
                <ul className="list-disc ml-6 space-y-1 text-gray-600">
                  {movie.cast.map((member, idx) => (
                    <li key={idx}>
                      🎭 {member.firstname} {member.lastname} as <span className="font-medium">{member.role}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-between mt-6">
              <Link
                to={`/update/${movie.id}`}
                className="flex items-center gap-2 px-4 py-2 bg-gray-400 !text-white rounded-lg transition"
              >
                <Pencil className="w-4 h-4" /> Update
              </Link>
              <button
                onClick={() => mutation.mutate(movie.id || movie._id)}
                className="flex items-center gap-2 px-4 py-2 !bg-red-400 text-white rounded-lg transition"
                type="button"
              >
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
