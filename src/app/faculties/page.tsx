"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import Image from "next/image";
import toast, { Toaster } from "react-hot-toast";
import { Education, Faculty, Publication } from "@/type/type";

export default function FacultyAdminPage() {
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [formData, setFormData] = useState<Partial<Faculty>>({
    slug: "",
    name: "",
    title: "",
    credentials: "",
    email: "",
    phone: "",
    bio: "",
    education: [],
    courses: [],
    publications: [],
    research: [],
    officeHours: { regular: "", appointmentInfo: "" },
  });
  const [image, setImage] = useState<File | null>(null);
  const [editId, setEditId] = useState<string | null>(null);

  const fetchFaculties = async () => {
    try {
      const res = await axios.get<Faculty[]>("http://127.0.0.1:8000/api/faculties");
      setFaculties(res.data);
    } catch (error) {
      console.error("Error fetching faculties:", error);
      toast.error("Failed to load faculties");
    }
  };

  useEffect(() => {
    fetchFaculties();
  }, []);

  const handleChange = <K extends keyof Faculty>(field: K, value: Faculty[K]) => {
    setFormData((prev) => ({ ...(prev as Partial<Faculty>), [field]: value }));
  };

  const handleArrayChange = (
    field: "education" | "publications",
    index: number,
    subField: string,
    value: string
  ) => {
    if (field === "education") {
      const arr = [...(formData.education || [])];
      arr[index] = { ...arr[index], [subField]: value } as Education;
      setFormData((prev) => ({ ...(prev as Partial<Faculty>), education: arr }));
    } else if (field === "publications") {
      const arr = [...(formData.publications || [])];
      arr[index] = { ...arr[index], [subField]: value } as Publication;
      setFormData((prev) => ({ ...(prev as Partial<Faculty>), publications: arr }));
    }
  };

  const resetForm = () => {
    setFormData({
      slug: "",
      name: "",
      title: "",
      credentials: "",
      email: "",
      phone: "",
      bio: "",
      education: [],
      courses: [],
      publications: [],
      research: [],
      officeHours: { regular: "", appointmentInfo: "" },
    });
    setImage(null);
    setEditId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const requiredFields = ["slug", "name", "title", "credentials", "email", "phone", "bio"];
  for (const key of requiredFields) {
    const value = (formData as Record<string, unknown>)[key];
    if (!value || (typeof value === "string" && value.trim() === "")) {
      toast.error(`Field "${key}" is required.`);
      return;
    }
  }

  // Only require image when creating a new faculty
  if (!image && !editId) {
    toast.error("Faculty image is required.");
    return;
  }

  const sendData = new FormData();
  (Object.keys(formData) as (keyof Faculty)[]).forEach((key) => {
    const value = formData[key];
    if (Array.isArray(value) || typeof value === "object") {
      sendData.append(key, JSON.stringify(value));
    } else if (value !== undefined && value !== null) {
      sendData.append(key, String(value));
    }
  });

  // Only append image if a file is selected
  if (image) sendData.append("image", image);

  try {
    if (editId) {
      await axios.post(
        `http://127.0.0.1:8000/api/faculties/${editId}?_method=PUT`,
        sendData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      toast.success("Faculty updated successfully!");
    } else {
      await axios.post(
        "http://127.0.0.1:8000/api/faculties",
        sendData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      toast.success("Faculty added successfully!");
    }

    resetForm();
    fetchFaculties();
  } catch (err) {
    if (axios.isAxiosError(err)) {
      console.error("Error saving faculty:", err.response?.data || err.message);

      
      if (err.response?.data && typeof err.response.data === "object") {
        const messages = Object.values(err.response.data).flat();
        toast.error(messages.join(" | "));
      } else {
        toast.error("Error saving faculty: " + err.message);
      }
    } else if (err instanceof Error) {
      console.error("Unexpected error:", err.message);
      toast.error("Unexpected error: " + err.message);
    } else {
      console.error("Unknown error:", err);
      toast.error("An unknown error occurred.");
    }
  }
};


  const handleEdit = (faculty: Faculty) => {
    setEditId(faculty.id);
    setFormData(faculty);
  };

  const deleteFaculty = async (id: string) => {
    if (!confirm("Are you sure you want to delete this faculty?")) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/api/faculties/${id}`);
      toast.success("Faculty deleted");
      fetchFaculties();
    } catch (err) {
      console.error("Error deleting faculty:", err);
      toast.error("Error deleting faculty");
    }
  };

  return (
    <div className="p-8 space-y-8">
      <Toaster position="top-right" />
      <h1 className="text-2xl font-bold text-blue-700">Admin - Faculties</h1>

      <form onSubmit={handleSubmit} className="space-y-4 border p-4 rounded">
        <div className="grid md:grid-cols-2 gap-4">
          <input required placeholder="Slug" className="border p-2 rounded" value={formData.slug || ""} onChange={(e) => handleChange("slug", e.target.value)} />
          <input required placeholder="Name" className="border p-2 rounded" value={formData.name || ""} onChange={(e) => handleChange("name", e.target.value)} />
          <input required placeholder="Title" className="border p-2 rounded" value={formData.title || ""} onChange={(e) => handleChange("title", e.target.value)} />
          <input required placeholder="Credentials" className="border p-2 rounded" value={formData.credentials || ""} onChange={(e) => handleChange("credentials", e.target.value)} />
          <input required placeholder="Email" className="border p-2 rounded" type="email" value={formData.email || ""} onChange={(e) => handleChange("email", e.target.value)} />
          <input
            required
            placeholder="Phone"
            className="border p-2 rounded"
            type="tel"
            pattern="[0-9]*"
            inputMode="numeric"
            value={formData.phone || ""}
            onChange={(e) => handleChange("phone", e.target.value.replace(/\D/g, ""))}
          />
          <textarea required placeholder="Short Bio" className="border p-2 rounded col-span-2" value={formData.bio || ""} onChange={(e) => handleChange("bio", e.target.value)} />
          <input
            required={!editId}
            type="file"
            accept="image/*"
            className="border p-2 rounded col-span-2"
            onChange={(e) => setImage(e.target.files ? e.target.files[0] : null)}
          />
        </div>

        {/* Education */}
        <h2 className="font-semibold mt-4">Education</h2>
        {formData.education?.map((edu, i) => (
          <div key={i} className="grid md:grid-cols-3 gap-2 items-center">
            <input placeholder="Degree" className="border p-2 rounded" value={edu.degree || ""} onChange={(e) => handleArrayChange("education", i, "degree", e.target.value)} />
            <input placeholder="Institution" className="border p-2 rounded" value={edu.institution || ""} onChange={(e) => handleArrayChange("education", i, "institution", e.target.value)} />
            <input placeholder="Year" className="border p-2 rounded" value={edu.year || ""} onChange={(e) => handleArrayChange("education", i, "year", e.target.value)} />
          </div>
        ))}
        <button
          type="button"
          className="bg-green-500 text-white px-3 py-1 rounded mt-2"
          onClick={() => setFormData(prev => ({ ...prev, education: [...(prev.education || []), { degree: "", institution: "", year: "" }] }))}
        >
          Add Education
        </button>

        {/* Courses */}
        <h2 className="font-semibold mt-4">Courses</h2>
        {formData.courses?.map((c, i) => (
          <div key={i} className="flex gap-2 items-center">
            <input placeholder="Course name" className="border p-2 rounded w-full" value={c || ""} onChange={(e) => {
              const updated = [...(formData.courses || [])];
              updated[i] = e.target.value;
              handleChange("courses", updated);
            }} />
          </div>
        ))}
        <button
          type="button"
          className="bg-green-500 text-white px-3 py-1 rounded mt-2"
          onClick={() => setFormData(prev => ({ ...prev, courses: [...(prev.courses || []), ""] }))}
        >
          Add Course
        </button>

        {/* Publications */}
        <h2 className="font-semibold mt-4">Publications</h2>
        {formData.publications?.map((pub, i) => (
          <div key={i} className="grid md:grid-cols-3 gap-2 items-center">
            <input placeholder="Title" className="border p-2 rounded" value={pub.title || ""} onChange={(e) => handleArrayChange("publications", i, "title", e.target.value)} />
            <input placeholder="Year" className="border p-2 rounded" value={pub.year || ""} onChange={(e) => handleArrayChange("publications", i, "year", e.target.value)} />
            <input placeholder="Publisher" className="border p-2 rounded" value={pub.publisher || ""} onChange={(e) => handleArrayChange("publications", i, "publisher", e.target.value)} />
          </div>
        ))}
        <button
          type="button"
          className="bg-green-500 text-white px-3 py-1 rounded mt-2"
          onClick={() => setFormData(prev => ({ ...prev, publications: [...(prev.publications || []), { title: "", year: "", publisher: "" }] }))}
        >
          Add Publication
        </button>

        {/* Research */}
        <h2 className="font-semibold mt-4">Research Interests</h2>
        {formData.research?.map((r, i) => (
          <div key={i} className="flex gap-2 items-center">
            <input placeholder="Research topic" className="border p-2 rounded w-full" value={r || ""} onChange={(e) => {
              const updated = [...(formData.research || [])];
              updated[i] = e.target.value;
              handleChange("research", updated);
            }} />
          </div>
        ))}
        <button
          type="button"
          className="bg-green-500 text-white px-3 py-1 rounded mt-2"
          onClick={() => setFormData(prev => ({ ...prev, research: [...(prev.research || []), ""] }))}
        >
          Add Research
        </button>

        {/* Office Hours */}
        <h2 className="font-semibold mt-4">Office Hours</h2>
        <input placeholder="Regular schedule" className="border p-2 rounded w-full" value={formData.officeHours?.regular || ""} onChange={(e) =>
          setFormData(prev => ({ ...(prev as Partial<Faculty>), officeHours: { ...(prev.officeHours ?? { regular: "", appointmentInfo: "" }), regular: e.target.value } }))
        } />
        <input placeholder="Appointment info" className="border p-2 rounded w-full" value={formData.officeHours?.appointmentInfo || ""} onChange={(e) =>
          setFormData(prev => ({ ...(prev as Partial<Faculty>), officeHours: { ...(prev.officeHours ?? { regular: "", appointmentInfo: "" }), appointmentInfo: e.target.value } }))
        } />

        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 mt-4">
          {editId ? "Update Faculty" : "Add Faculty"}
        </button>
      </form>

      <table className="w-full border mt-8">
        <thead className="bg-gray-200">
          <tr>
            <th className="p-2">Image</th>
            <th className="p-2">Name</th>
            <th className="p-2">Title</th>
            <th className="p-2">Email</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {faculties.map((f) => (
            <tr key={f.id} className="border-t">
              <td className="p-2">
                {f.image ? (
                  <Image
                    src={`http://127.0.0.1:8000${f.image.startsWith("/storage") ? f.image : "/storage" + f.image}`}
                    alt={f.name}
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
              <td className="p-2">{f.name}</td>
              <td className="p-2">{f.title}</td>
              <td className="p-2">{f.email}</td>
              <td className="p-2 space-x-2">
                <button onClick={() => handleEdit(f)} className="bg-yellow-500 text-white px-3 py-1 rounded">Edit</button>
                <button onClick={() => deleteFaculty(f.id)} className="bg-red-500 text-white px-3 py-1 rounded">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
