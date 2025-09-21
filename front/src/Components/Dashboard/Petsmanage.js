import { useState, useEffect } from "react";
import axiosInstance from "../../config/axious";

export default function Pets() {
  const [pets, setPets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [breeds, setBreeds] = useState([]);
  const [allBreeds, setAllBreeds] = useState([]); // Store all breeds for lookup
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [newPet, setNewPet] = useState({
    photo: "",
    id: "",
    type: "",
    gender: "",
    name: "",
    age: "",
    history: "",
    status: "",
    BreedName: "",
  });
  const [editIndex, setEditIndex] = useState(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    const shelterStaffId = storedUser?.id;

    const fetchInitialData = async () => {
      try {
        const categoriesResponse = await axiosInstance.get("/api/Category/GetAll");
        setCategories(categoriesResponse.data);

        const breedsPromises = categoriesResponse.data.map(category => 
          axiosInstance.get(`/api/Breed/${category.id}`)
        );
        const breedsResponses = await Promise.all(breedsPromises);
        
        const allBreedsData = breedsResponses.flatMap(response => response.data);
        setAllBreeds(allBreedsData);

        if (shelterStaffId) {
          const petsResponse = await axiosInstance.get(`/api/Animal/Shelter/${shelterStaffId}`);
          
          const mappedPets = petsResponse.data.map((item) => {
            const category = categoriesResponse.data.find(cat => cat.id === item.animalCategoryId);
            const breed = allBreedsData.find(b => b.id === item.breedId);
            
            return {
              id: item.id,
              name: item.animalName,
              gender: item.animalGender,
              status: item.animalStatus,
              history: item.animalHistory,
              photo: item.image,
              age: item.age,
              type: item.animalCategoryId?.toString() || "",
              breedName: item.breedId?.toString() || "",
              categoryName: item.categoryName || "Unknown",
              breedName: item.breedName || "Unknown"
            };
          });

          setPets(mappedPets);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchInitialData();
  }, []);

  useEffect(() => {
    const fetchBreeds = async () => {
      if (newPet.type) {
        try {
          const response = await axiosInstance.get(`/api/Breed/${newPet.type}`);
          setBreeds(response.data);
        } catch (error) {
          console.error("Error fetching breeds:", error);
        }
      } else {
        setBreeds([]);
      }
    };

    fetchBreeds();
  }, [newPet.type]);

  const handleDelete = (id) => {
    axiosInstance
      .delete(`/api/Animal/${id}`)
      .then(() => {
        setPets(pets.filter((pet) => pet.id !== id));
      })
      .catch(() => setError("Failed to delete pet"));
  };

  const handleEdit = (index) => {
    setEditIndex(index);
    setNewPet(pets[index]);
    setShowModal(true);
  };

  const handleChange = (e) => {
    setNewPet({ ...newPet, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const storedUser = JSON.parse(localStorage.getItem("user"));
    const shelterStaffId = storedUser?.id;

    try {
      if (editIndex !== null) {
        const petId = newPet.id;

        const formData = new FormData();
        formData.append("AnimalName", newPet.name);
        formData.append("AnimalStatus", newPet.status);
        formData.append("AnimalHistory", newPet.history);
        formData.append("Image", newPet.photo);
        formData.append("Age", newPet.age);

        await axiosInstance.put(`/api/Animal/${petId}`, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

        const updatedPet = {
          ...newPet,
          categoryName: categories.find(cat => cat.id === parseInt(newPet.type))?.categoryName || "Unknown",
          breedName: allBreeds.find(b => b.id === parseInt(newPet.Breedname))?.name || "Unknown"
        };

        const updatedPets = [...pets];
        updatedPets[editIndex] = updatedPet;
        setPets(updatedPets);
      } else {
        const newPetData = {
          animalName: newPet.name,
          animalGender: newPet.gender,
          animalStatus: newPet.status,
          animalHistory: newPet.history,
          image: newPet.photo,
          age: newPet.age,
          animalCategoryId: parseInt(newPet.type),
          breedId: parseInt(newPet.Breedname),
          shelterStaffId: shelterStaffId,
        };

        const response = await axiosInstance.post("/api/Animal", newPetData);
        
        const createdPet = {
          ...newPet,
          id: response.data.id,
          categoryName: categories.find(cat => cat.id === parseInt(newPet.type))?.categoryName || "Unknown",
          breedName: allBreeds.find(b => b.id === parseInt(newPet.Breedname))?.name || "Unknown"
        };

        setPets([...pets, createdPet]);
      }
    } catch (error) {
      console.error("Error saving pet:", error);
      if (error.response) {
        console.error("Backend error:", error.response.data);
      }
    }

    setNewPet({
      photo: "",
      id: "",
      type: "",
      gender: "",
      name: "",
      age: "",
      history: "",
      status: "",
      Breedname: "",
    });
    setEditIndex(null);
    setShowModal(false);
  };

  return (
    <div className="table-container" style={{ width: "100%", textAlign: "center" }}>
      <h1 className="table-title">Pets List</h1>
      {error && <div className="error-message">{error}</div>}
      <table className="pets-table" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Photo</th>
            <th>Type</th>
            <th>Breed</th>
            <th>Gender</th>
            <th>Name</th>
            <th>Age</th>
            <th>History</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {pets.map((pet, index) => (
            <tr key={pet.id}>
              <td>{pet.id}</td>
              <td>
                {pet.photo ? (
                  <img
                    src={pet.photo}
                    alt={pet.name}
                    style={{
                      width: "60px",
                      height: "60px",
                      objectFit: "cover",
                      borderRadius: "6px",
                    }}
                  />
                ) : (
                  "No Photo"
                )}
              </td>
              <td>{pet.categoryName}</td>
              <td>{pet.breedName}</td>
              <td>{pet.gender}</td>
              <td>{pet.name}</td>
              <td>{pet.age}</td>
              <td>{pet.history}</td>
              <td>{pet.status}</td>
              <td>
                <button className="edit-button" onClick={() => handleEdit(index)}>
                  Edit
                </button>
                <button
                  className="del-button"
                  onClick={() => handleDelete(pet.id)}
                  style={{ marginLeft: "8px" }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: "20px" }}>
        <button className="add-button" onClick={() => setShowModal(true)}>
          Add Pet
        </button>
      </div>

      {showModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            overflow: "scroll",
          }}
        >
          <div
            style={{
              backgroundColor: "#fff",
              padding: "30px",
              borderRadius: "10px",
              width: "400px",
              boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
            }}
          >
            <h2 style={{ marginBottom: "20px" }}>
              {editIndex !== null ? "Edit Pet" : "Add New Pet"}
            </h2>
            <form
              onSubmit={handleSubmit}
              style={{ display: "flex", flexDirection: "column", gap: "15px" }}
            >
              <div style={{ textAlign: "left" }}>
                <label>Photo URL</label>
                <input
                  type="text"
                  name="photo"
                  value={newPet.photo}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                  required
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #ccc",
                    borderRadius: "5px",
                  }}
                />
              </div>

              {/* Category */}
              <div style={{ textAlign: "left" }}>
                <label>Category</label>
                <select
                  name="type"
                  value={newPet.type}
                  onChange={handleChange}
                  required
                  disabled={editIndex !== null}
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #ccc",
                    borderRadius: "5px",
                    backgroundColor: editIndex !== null ? "#eee" : "#fff",
                  }}
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.categoryName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Breed */}
              <div style={{ textAlign: "left" }}>
                <label>Breed</label>
                <select
                  name="Breedname"
                  value={newPet.Breedname}
                  onChange={handleChange}
                  required
                  disabled={editIndex !== null}
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #ccc",
                    borderRadius: "5px",
                    backgroundColor: editIndex !== null ? "#eee" : "#fff",
                  }}
                >
                  <option value="">Select Breed</option>
                  {breeds.map((breed) => (
                    <option key={breed.id} value={breed.id}>
                      {breed.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Gender */}
              <div style={{ textAlign: "left" }}>
                <label>Gender</label>
                <label>
                  <input
                    type="radio"
                    name="gender"
                    value="male"
                    checked={newPet.gender === "male"}
                    onChange={handleChange}
                    disabled={editIndex !== null}
                  />
                  Male
                </label>
                <label style={{ marginLeft: "10px" }}>
                  <input
                    type="radio"
                    name="gender"
                    value="female"
                    checked={newPet.gender === "female"}
                    onChange={handleChange}
                    disabled={editIndex !== null}
                  />
                  Female
                </label>
              </div>

              {/* Other fields */}
              {["name", "age", "history", "status"].map((field) => (
                <div key={field} style={{ textAlign: "left" }}>
                  <label>{field.charAt(0).toUpperCase() + field.slice(1)}</label>
                  <input
                    type="text"
                    name={field}
                    value={newPet[field]}
                    onChange={handleChange}
                    required
                    style={{
                      width: "100%",
                      padding: "8px",
                      border: "1px solid #ccc",
                      borderRadius: "5px",
                    }}
                  />
                </div>
              ))}

              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <button
                  type="submit"
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#28a745",
                    color: "#fff",
                    border: "none",
                    borderRadius: "5px",
                    cursor: "pointer",
                  }}
                >
                  {editIndex !== null ? "Update" : "Add"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditIndex(null);
                  }}
                  style={{
                    padding: "10px 20px",
                    backgroundColor: "#dc3545",
                    color: "#fff",
                    border: "none",
                    borderRadius: "5px",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}