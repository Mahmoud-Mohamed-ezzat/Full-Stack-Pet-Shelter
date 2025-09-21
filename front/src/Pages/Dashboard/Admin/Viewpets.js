import './Adminpets.css';
import { useState,useEffect } from 'react';
import React from 'react';
import axiosInstance from "../../../config/axious";

const Adminpets = () => {
  const [pets, setPets] = useState([]);
  const[error,setError]=useState();

  useEffect(() => {
    axiosInstance.get('/api/Animal/Adopter')
      .then((response) => {
        setPets(response.data);
        console.log(response);
      })
      .catch(() => {
        setError("Failed to load pets");
      });
  }, []);


  const handleDelete = (id) => {
    axiosInstance.delete(`/api/Animal/${id}`)
      .then(() => {
        setPets(pets.filter(pet => pet.id !== id));
      })
      .catch(() => setError('Failed to delete product'));
  };

  return (
    <div className="main-page">
      <div className="pets-grid">
        {pets.map(pet => (
          <div key={pet.Id} className="pet-container">
            <div className="pet-box">
              <div className="pet-image-container">
              {pet.image ? (
                  <img
                    src={pet.image}
                    alt={pet.name}
                    className='pet-image'
                  />
                ) : (
                  "No Photo"
                )}
              </div>
              <h3 className="pet-name">{pet.animalName}</h3>
              <p className="pet-statues">status: {pet.animalStatus}</p>
              <p className="pet-shelter">ShelterName: {pet.shelterName}</p>
            </div>

            <button
              className="delete-button"
              onClick={() => handleDelete(pet.id)}
              style={{ marginTop: "8px", marginLeft: "157px" }}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Adminpets;
