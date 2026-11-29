

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import { config } from "../config";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

function Login() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    try {
      const response = await api.post("/login", data);
      localStorage.setItem(config.TOKEN_KEY, response.data.token);
      navigate("/dashboard");
    } catch (error) {
      alert(error.friendly || "Login failed");
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f1e9] flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-md bg-[#fffaf7] rounded-3xl border border-[#ead5dc] shadow-sm p-8 md:p-10">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 mb-10">
          <div className="w-11 h-11 rounded-xl bg-[#c77b96] flex items-center justify-center">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-6 h-6"
            >
              <path d="m12 3 9 5-9 5-9-5 9-5Z" />
              <path d="m3 12 9 5 9-5" />
              <path d="m3 16 9 5 9-5" />
            </svg>
          </div>

          <span className="text-xl font-bold text-[#493840]">
            PulseWorks AI
          </span>
        </Link>

        {/* Heading */}
        <h1 className="text-3xl font-bold text-[#493840]">
          Welcome back
        </h1>

        <p className="text-[#89727d] mt-2 mb-8">
          Sign in to continue to your workspace.
        </p>

        {/* Login form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2 text-[#493840]">
              Email address
            </label>

            <input
              type="email"
              {...register("email")}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl border border-[#ead5dc] bg-[#f8f1e9] outline-none focus:border-[#c77b96]"
            />

            {errors.email && (
              <p className="text-red-500 text-sm mt-1">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-[#493840]">
              Password
            </label>

            <input
              type="password"
              {...register("password")}
              placeholder="Enter your password"
              className="w-full px-4 py-3 rounded-xl border border-[#ead5dc] bg-[#f8f1e9] outline-none focus:border-[#c77b96]"
            />

            {errors.password && (
              <p className="text-red-500 text-sm mt-1">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-[#c77b96] text-white font-semibold hover:bg-[#ad617f] transition disabled:opacity-60"
          >
            {isSubmitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="text-center text-sm text-[#89727d] mt-8">
          Don't have an account? Contact your administrator.
        </p>

        <Link
          to="/"
          className="block text-center text-sm text-[#ad617f] mt-5 hover:underline"
        >
          ← Back to home
        </Link>
      </div>
    </div>
  );
}

export default Login;