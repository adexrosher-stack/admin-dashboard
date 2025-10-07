import Image from "next/image";
import React from "react";

type Post = {
  id: number;
  title: string;
  date: string;
  author: string;
  category: string;
  description: string;
  image?: string;
  image_source?: string;
  content: string;
};

async function getPostsByCategory(category: string): Promise<Post[]> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

  const res = await fetch(`${baseUrl}/posts/category/${category}`, {
    next: { revalidate: 60 }, // cache for 1 min
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch posts for category: ${category}`);
  }

  return res.json();
}

export default async function CategoryPage({
  params,
}: {
  params: { category: string };
}) {
  const { category } = params;

  let posts: Post[] = [];

  try {
    posts = await getPostsByCategory(category);
  } catch (error) {
    console.error(error);
  }

  if (!posts || posts.length === 0) {
    return (
      <div className="p-6 text-center">
        <h1 className="text-2xl font-semibold">No posts found for “{category}”</h1>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold capitalize mb-4">{category} Posts</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <div
            key={post.id}
            className="border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition"
          >
            {post.image && (
              <Image
                src={post.image}
                alt={post.title}
                className="w-full h-48 object-cover"
                width={150}
                height={100}
              />
            )}
            <div className="p-4">
              <h2 className="text-xl font-semibold">{post.title}</h2>
              <p className="text-sm text-gray-500">
                {post.date} · {post.author}
              </p>
              <p className="mt-2 text-gray-700 text-sm">{post.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
