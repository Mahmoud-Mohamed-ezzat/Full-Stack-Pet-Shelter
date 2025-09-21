import { useState, useEffect } from "react";
import { toast, Toaster } from "react-hot-toast";
import { useParams } from "react-router-dom";
import axiosInstance from "../../../config/axious";
import '../../Dashboard/Dashboard.css';

export default function Breeds() {
  const { categoryId } = useParams();
  const [allBreeds, setAllBreeds] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [editIndex, setEditIndex] = useState(null);


  useEffect(() => {
    axiosInstance.get(`api/Breed/getall`)
      .then(res => {
        setAllBreeds(res.data);
      })
      .catch(err => {
        toast.error("Failed to fetch breeds");
        console.error(err);
      });
  }, []);

  const filteredBreeds = allBreeds.filter(b => b.categoryId === parseInt(categoryId));

  const handleEdit = (index) => {
    setEditIndex(index);
    setNewName(filteredBreeds[index].name);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    axiosInstance.delete(`api/Breed/${id}`)
      .then(() => {
        setAllBreeds(allBreeds.filter(b => b.id !== id));
        toast.success("Breed deleted");
      })
      .catch(err => {
        toast.error("Failed to delete breed");
        console.error(err);
      });
  };

  const handleAdd = () => {
    setNewName("");
    setEditIndex(null);
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newName.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }

    const trimmedName = newName.trim();
    const breedData = new FormData();
    breedData.append("Name", trimmedName);

    if (editIndex !== null) {
      const breedId = filteredBreeds[editIndex].id;

      axiosInstance.put(`api/Breed/${breedId}`, breedData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      })
        .then(() => {
          const updated = [...allBreeds];
          const indexInAll = allBreeds.findIndex(b => b.id === breedId);
          updated[indexInAll].name = trimmedName;
          setAllBreeds(updated);
          toast.success("Breed updated!");
        })
        .catch(err => {
          toast.error("Failed to update breed");
          console.error(err);
        });
    } else {
      axiosInstance.post(`api/Breed`, { name: trimmedName, animalCategoryId: parseInt(categoryId) })
        .then(res => {
          setAllBreeds([...allBreeds, res.data]);
          toast.success("Breed added!");
        })
        .catch(err => {
          toast.error("Failed to add breed");
          console.error(err);
        });
    }

    setShowModal(false);
    setEditIndex(null);
    setNewName("");
  };

  return (
    <div className="breeds-container">
      <Toaster position="top-center" />
      <h1 className="breeds-title">Breeds for Category ID: {categoryId}</h1>

      <table className="breeds-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredBreeds.map((breed, index) => (
            <tr key={breed.id}>
              <td>{breed.id}</td>
              <td>{breed.name}</td>
              <td>
                <div className="breeds-action-buttons">
                  <button className="breeds-edit-button" onClick={() => handleEdit(index)}>Edit</button>
                  <button className="breeds-del-button" onClick={() => handleDelete(breed.id)}>Delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button className="breeds-add-button" onClick={handleAdd} style={{ marginBottom: "20px" }}>
        Add Breed
      </button>

      {showModal && (
        <div className="breeds-modal-overlay">
          <div className="breeds-modal-content">
            <h2>{editIndex !== null ? "Edit Breed" : "Add Breed"}</h2>
            <form className="breeds-modal-form" onSubmit={handleSubmit}>
              <label className="breeds-modal-label">Breed Name</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
              <div className="breeds-modal-buttons">
                <button type="submit">{editIndex !== null ? "Update" : "Add"}</button>
                <button type="button" onClick={() => { setShowModal(false); setEditIndex(null); }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}