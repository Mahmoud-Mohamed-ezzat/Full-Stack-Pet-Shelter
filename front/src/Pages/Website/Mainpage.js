import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../Website/Mainpage.css';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import axiosInstance from '../../config/axious';


export default function MainPage() {
  const [loading, setLoading] = useState(false);
  const [pets, setPets] = useState([]);
  const [filteredPets, setFilteredPets] = useState([]);
  const [selectedType, setSelectedType] = useState('');
  const [selectedBreed, setSelectedBreed] = useState('');
  const [availableBreeds, setAvailableBreeds] = useState([]);
  const [searchInput, setSearchInput] = useState('');    

  const navigate = useNavigate();

  useEffect(() => {
    fetchAllPets();
  }, []);

  const fetchAllPets = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get('/api/Animal/Adopter');
      setPets(response.data);
      setFilteredPets(response.data);
    } catch (error) {
      console.error('Error fetching pets:', error);
      toast.error('Failed to load pets.');
    } finally {
      setLoading(false);
    }
  };

  const handleTypeSearch = async (typeInput) => {
    const type = typeInput.trim().toLowerCase();
    if (!type) return;

    setSelectedType(type);
    setSelectedBreed('');
    try {
      const response = await axiosInstance.get(`/api/Animal/GetByCategory/${type}`);

      const updatedPets = response.data.map((pet) => {
        const matched = pets.find((p) => p.id === pet.id);
        return {
          ...pet,
          breedName: pet.breedName || matched?.breedName || 'No breed available',
        };
      });

      setPets(updatedPets);
      setFilteredPets(updatedPets);

      const breeds = [
        ...new Set(
          updatedPets
            .map((pet) => pet.breedName)
            .filter((b) => b && b.trim() !== '')
        ),
      ];
      setAvailableBreeds(breeds);
    } catch (error) {
      console.error('Error searching by type:', error);
      toast.error('Failed to search by animal type.');
    }
  };

  const handleBreedFilter = async (breed) => {
    setSelectedBreed(breed);
    if (!breed) {
      setFilteredPets(pets);
      return;
    }

    try {
      const response = await axiosInstance.get(`/api/Animal/GetByBreed/${breed}`);
      const filtered = response.data.filter(
        (pet) => pet.categoryName.toLowerCase() === selectedType
      );
      setFilteredPets(filtered);
    } catch (error) {
      console.error('Error filtering by breed:', error);
      toast.error('Failed to filter by breed.');
    }
  };

  const resetSearch = async () => {
    setSelectedType('');
    setSelectedBreed('');
    setAvailableBreeds([]);
    setSearchInput(''); 
    await fetchAllPets();
  };

  return (
    <div className="main-page">
      
      <Navbar
        onSearch={handleTypeSearch}
        onFilter={handleBreedFilter}
        onReset={resetSearch}
        selectedType={selectedType}
        selectedBreed={selectedBreed}
        availableBreeds={availableBreeds}
        searchInput={searchInput}  
        setSearchInput={setSearchInput}   
      />
      <div className="pets-grid">
        {loading ? (
          <p>Loading...</p>
        ) : filteredPets.length === 0 ? (
          <p>No pets found.</p>
        ) : (
          filteredPets.map((pet) => (
            <PetBox
              key={pet.id}
              pet={pet}
              onDetailsClick={() => navigate(`/details/${pet.id}`)}
            />
          ))
        )}
      </div>
    </div>
  );
};

const Navbar = ({
  onSearch,
  onFilter,
  onReset,
  selectedType,
  selectedBreed,
  availableBreeds,
  searchInput,
  setSearchInput,
  onLogout
}) => {
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    onSearch(searchInput);
  };
  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
};
  return (
    <nav className="navbar">
      <div className="logo">PetAdopt</div>

      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          placeholder="Search by type (e.g., cats, dogs, birds)"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        
        <button type="button" onClick={onReset} className="reset-btn">
          Reset
        </button>
      </form>

      {selectedType && availableBreeds.length > 0 && (
        <div className="breed-filter">
          <select
            id="breedSelect"
            value={selectedBreed}
            onChange={(e) => onFilter(e.target.value)}
            className="breed-select"
          >
            <option value="">All Breeds</option>
            {availableBreeds.map((breed) => (
              <option key={breed} value={breed}>
                {breed}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="nav-actions">
        <button onClick={() => navigate('/adpoterchats')} className="chat-btn">
          <span className="chat-icon">💬</span>
          <span className="chat-text">Chat Us</span>
        </button>
      </div>

      <button onClick={() => navigate('/userrequests')} className="requests-btn">
        View Requests
      </button>
      <button onClick={handleLogout} className="logout-btn" title="Logout">
          <span className="menu-icon">⏻</span>
        </button>
    </nav>
  );
};

const PetBox = ({ pet, onDetailsClick }) => (
  <div className="pet-box">
      <div className="pet-image-container">
        {pet.image ? (
          <img
            src={pet.image}
            alt={pet.animalName}
          />
        ) : (
          "No Photo"
        )}
      </div>
    <h3 className="pet-name">{pet.animalName}</h3>
    <p className="pet-breed">{pet.breedName || 'No breed available'}</p>
    <button className="details-btn" onClick={() => onDetailsClick(pet.id)}>
      View Details
    </button>
  </div>
);

