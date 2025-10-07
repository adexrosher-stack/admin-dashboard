"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import axios from "axios";

export default function HomePage() {
  const router = useRouter();
  const [stats, setStats] = useState({ posts: 0, faculties: 0 });

  const API_BASE =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api";

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [postsRes, facultiesRes] = await Promise.all([
          axios.get(`${API_BASE}/posts`),
          axios.get(`${API_BASE}/faculties`),
        ]);

        setStats({
          posts: postsRes.data.length || 0,
          faculties: facultiesRes.data.length || 0,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      }
    };

    fetchStats();
  }, [API_BASE]);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 bg-gradient-to-br from-blue-100 via-white to-gray-100 text-gray-800">
   
      <div className="mb-4">
        <div className="w-36 h-36 rounded-full overflow-hidden border-4 border-blue-500 shadow-lg">
          <Image
            src="/owner.png"
            alt="Admin Profile"
            width={144}
            height={144}
            className="object-cover w-full h-full"
          />
        </div>
      </div>

     
      <h2 className="text-2xl font-semibold mb-2">
        Welcome back,{" "}
        <span className="font-bold text-blue-600">ADMIN</span> 👋
      </h2>

      
      <div className="text-center space-y-3 mb-8">
        <h1 className="text-5xl font-extrabold">Admin Dashboard</h1>
        <p className="text-lg opacity-80">
          Manage your blog posts and faculty data from one place.
        </p>
      </div>

      
      <div className="grid gap-6 md:grid-cols-2 mb-10 w-full max-w-4xl">
        
        <div
          onClick={() => router.push("/posts")}
          className="p-6 rounded-2xl shadow bg-white cursor-pointer"
        >
          <h2 className="text-lg opacity-80 mb-2">Total Posts</h2>
          <p className="text-4xl font-bold text-blue-600">{stats.posts}</p>
          <p className="text-sm opacity-70 mt-2">Click to manage posts</p>
        </div>
        <div
          onClick={() => router.push("/faculties")}
          className="p-6 rounded-2xl shadow bg-white cursor-pointer "
        >
          <h2 className="text-lg opacity-80 mb-2">Total Faculties</h2>
          <p className="text-4xl font-bold text-blue-600">{stats.faculties}</p>
          <p className="text-sm opacity-70 mt-2">Click to manage faculties</p>
        </div>
      </div>

<div className="flex flex-col md:flex-row justify-center items-center gap-8 mt-0 mb-0">
  
  <button
    onClick={() => router.push("/posts")}
    className="px-12 py-6 rounded-2xl font-semibold text-lg bg-white text-gray-800 shadow hover:shadow-xl transition-transform hover:-translate-y-1"
  >
    MANAGE POSTS
  </button>

  <button
    onClick={() => router.push("/faculties")}
    className="px-12 py-6 rounded-2xl font-semibold text-lg bg-white text-gray-800 shadow hover:shadow-xl transition-transform hover:-translate-y-1"
  >
    MANAGE FACULTIES
  </button>
</div>


      
      <footer className="mt-12 text-sm opacity-60 text-center">
        © {new Date().getFullYear()} Admin Portal. All rights reserved.
      </footer>
    </main>
  );
}
