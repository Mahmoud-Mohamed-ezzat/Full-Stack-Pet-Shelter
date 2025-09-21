import { useState, useEffect } from "react";
import { toast, Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../../config/axious";
import '../../Dashboard/Dashboard.css';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [editIndex, setEditIndex] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    axiosInstance.get(`/api/Category/GetAll`)
      .then(res => {
        setCategories(res.data);
      })
      .catch(err => {
        toast.error("Error while fetching categories.");
        console.error(err);
      });
  }, []);

  const handleEdit = (index) => {
    const category = categories[index];
    setNewName(category.categoryName);
    setEditIndex(index);
    setIsEditing(true);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    axiosInstance.delete(`api/Category/${id}`)
      .then(() => {
        setCategories(categories.filter(category => category.id !== id));
        toast.success("Category deleted!");
      })
      .catch(err => {
        toast.error("Failed to delete category.");
        console.error(err);
      });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newName.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }

    const trimmedName = newName.trim();

    if (isEditing) {
      const categoryToUpdate = {
        id: categories[editIndex].id,
        categoryName: trimmedName
      };

      axiosInstance.put(`api/Category/${categoryToUpdate.id}`, categoryToUpdate)
        .then(() => {
          const updated = [...categories];
          updated[editIndex].categoryName = trimmedName;
          setCategories(updated);
          toast.success("Category updated!");
        })
        .catch(err => {
          toast.error("Failed to update category.");
          console.error(err);
        });
    } else {
      const newCategory = {
        categoryName: trimmedName
      };

      axiosInstance.post(`api/Category`, newCategory)
        .then((res) => {
          setCategories([...categories, res.data]);
          toast.success("Category added!");
        })
        .catch(err => {
          toast.error("Failed to add category.");
          console.error(err);
        });
    }

    setShowModal(false);
    setEditIndex(null);
    setNewName("");
  };

  const handleViewBreeds = (id) => {
    navigate(`/dashboard/admin/breeds/${id}`);
  };

  return (
    <div className="categories-container">
      <Toaster position="top-center" />
      <h1 className="categories-title">Categories</h1>

      <table className="categories-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {categories.map((cat, index) => (
            <tr key={cat.id}>
              <td>{cat.id}</td>
              <td>{cat.categoryName}</td>
              <td>
                <div className="categories-action-buttons">
                  <button className="categories-edit-button" onClick={() => handleEdit(index)}>Edit</button>
                  <button className="categories-del-button" onClick={() => handleDelete(cat.id)}>Delete</button>
                  <button className="categories-view-button" onClick={() => handleViewBreeds(cat.id)}>View Breeds</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button 
        className="categories-add-button"
        onClick={() => {
          setShowModal(true);
          setNewName("");
          setIsEditing(false);
        }}
      >
        Add Category
      </button>

      {showModal && (
        <div className="categories-modal-overlay">
          <div className="categories-modal-content">
            <h2>{isEditing ? "Edit Category" : "Add Category"}</h2>
            <form className="categories-modal-form" onSubmit={handleSubmit}>
              <label className="categories-modal-label">Category Name</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
              <div className="categories-modal-buttons">
                <button type="submit">{isEditing ? "Update" : "Add"}</button>
                <button type="button" onClick={() => {
                  setShowModal(false);
                  setEditIndex(null);
                  setNewName("");
                }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
