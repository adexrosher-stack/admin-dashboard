"use client";

import React, { useEffect, useState, FormEvent } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import Image from "next/image";

interface BlogPost {
  id?: number;
  title: string;
  date: string;
  author?: string;
  category: string;
  description: string;
  image?: string;
  image_source?: string;
  content: string;
  image_url?: string;
}

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [form, setForm] = useState<Omit<BlogPost, "id">>({
    title: "",
    date: "",
    author: "",
    category: "",
    description: "",
    image: "",
    image_source: "",
    content: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);


  const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api";

  const categories = ["Article", "News", "Event", "Announcement", "Research", "Update"];

 
  const fetchPosts = async () => {
    try {
      const res = await axios.get<BlogPost[]>(`${API_BASE}/posts`);
      setPosts(res.data);
    } catch (err) {
      console.error("Error fetching posts:", err);
      toast.error("Failed to load posts");
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!form.title || !form.date || !form.category || !form.description || !form.content) {
      toast.error("Please fill all required fields.");
      return;
    }

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });
    if (imageFile) formData.append("image", imageFile);

    setLoading(true);
    try {
      if (editId) {
        await axios.post(`${API_BASE}/posts/${editId}?_method=PUT`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Post updated!");
      } else {
        await axios.post(`${API_BASE}/posts`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Post added!");
      }

      
      setForm({
        title: "",
        date: "",
        author: "",
        category: "",
        description: "",
        image: "",
        image_source: "",
        content: "",
      });
      setImageFile(null);
      setEditId(null);
      fetchPosts();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Failed to save post");
      } else {
        toast.error("Unexpected error saving post");
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  
  const handleEdit = (post: BlogPost) => {
    setEditId(post.id || null);
    setForm(post);
  };

 
  const deletePost = async (id: number) => {
    if (!confirm("Are you sure you want to delete this post?")) return;
    try {
      await axios.delete(`${API_BASE}/posts/${id}`);
      toast.success("Post deleted successfully");
      fetchPosts();
    } catch (err) {
      toast.error("Failed to delete post");
      console.error(err);
    }
  };

  return (
    <div className="p-8 space-y-8">
      <Toaster position="top-right" />
      <h1 className="text-2xl font-bold text-blue-700 mb-4">Admin - Blog Posts</h1>

     
      <form onSubmit={handleSubmit} className="space-y-4 border p-4 rounded bg-white shadow">
        <div className="grid md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="border p-2 rounded"
            required
          />
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="border p-2 rounded"
            required
          />
          <input
            type="text"
            placeholder="Author (optional)"
            value={form.author}
            onChange={(e) => setForm({ ...form, author: e.target.value })}
            className="border p-2 rounded"
          />
          <select
            required
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="border p-2 rounded"
          >
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <input
          type="text"
          placeholder="Image Source (optional)"
          value={form.image_source}
          onChange={(e) => setForm({ ...form, image_source: e.target.value })}
          className="border p-2 w-full rounded"
        />

        <textarea
          placeholder="Short Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="border p-2 w-full rounded"
          required
          rows={2}
        />

        <textarea
          placeholder="Main HTML Content"
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          className="border p-2 w-full rounded"
          required
          rows={5}
        />

        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImageFile(e.target.files ? e.target.files[0] : null)}
          className="border p-2 w-full rounded"
        />

        <button
          type="submit"
          disabled={loading}
          className={`px-4 py-2 rounded text-white ${
            loading ? "bg-gray-500" : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? "Saving..." : editId ? "Update Post" : "Add Post"}
        </button>
      </form>

     
      <table className="w-full border mt-8">
        <thead className="bg-gray-200">
          <tr>
            <th className="p-2">Image</th>
            <th className="p-2">Title</th>
            <th className="p-2">Category</th>
            <th className="p-2">Date</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((b) => (
            <tr key={b.id} className="border-t">
              <td className="p-2">
                {b.image_url ? (
                  <Image
                    src={
                      b.image_url.startsWith("http")
                        ? b.image_url
                        : `${API_BASE.replace("/api", "")}${b.image_url}`
                    }
                    alt={b.title}
                    width={64}
                    height={64}
                    className="w-16 h-16 object-cover rounded"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gray-200 flex items-center justify-center rounded text-xs text-gray-500">
                    No Image
                  </div>
                )}
              </td>
              <td className="p-2">{b.title}</td>
              <td className="p-2">{b.category}</td>
              <td className="p-2">{b.date}</td>
              <td className="p-2 space-x-2">
                <button
                  onClick={() => handleEdit(b)}
                  className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                >
                  Edit
                </button>
                <button
                  onClick={() => b.id && deletePost(b.id)}
                  className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
