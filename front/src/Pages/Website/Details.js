import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '../Website/Details.css';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import axiosInstance from '../../config/axious';

const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
};

const hasPendingAdoptionRequest = async (userId, animalId) => {
  try {
    const response = await axiosInstance.get(`/api/Requests/Adopter/${userId}`);
    return response.data.some(req => req.animalId === parseInt(animalId));
  } catch (error) {
    console.error('Error checking requests:', error);
    return false;
  }
};

const DetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adoptLoading, setAdoptLoading] = useState(false);
  const [hasPendingRequest, setHasPendingRequest] = useState(false);
  const [error, setError] = useState(null);

  const user = getCurrentUser();

  useEffect(() => {
    const loadPetDetails = async () => {
      setLoading(true);
      setError(null);

      try {
        const [petResponse, pending] = await Promise.all([
          axiosInstance.get(`/api/Animal/${id}`),
          user?.id ? hasPendingAdoptionRequest(user.id, id) : Promise.resolve(false)
        ]);

        setPet(petResponse.data);
        setHasPendingRequest(pending);
      } catch (err) {
        console.error('Error loading pet details:', err);
        setError('Failed to load pet details.');
        toast.error('Failed to load pet details.');
      } finally {
        setLoading(false);
      }
    };

    loadPetDetails();
  }, [id, user?.id]);

  const handleAdopt = useCallback(async () => {
    if (!user?.id) {
      toast.error('Please login first');
      return navigate('/login');
    }

    if (hasPendingRequest || adoptLoading) return;

    try {
      setAdoptLoading(true);

      const alreadyRequested = await hasPendingAdoptionRequest(user.id, id);
      if (alreadyRequested) {
        toast.info('You already submitted a request for this pet');
        setHasPendingRequest(true);
        return;
      }

      await axiosInstance.post('/api/Requests', {
        animalId: id,
        adopterId: user.id
      });

      toast.success('Adoption request submitted!');
      setHasPendingRequest(true);
    } catch (error) {
      console.error('Adoption error:', error);
      toast.error(error.response?.data?.message || 'Request failed');
    } finally {
      setAdoptLoading(false);
    }
  }, [user, id, hasPendingRequest, adoptLoading, navigate]);

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error-message">{error}</div>;
  if (!pet) return <div className="not-found">Pet not found</div>;

  const isAvailable = pet?.animalStatus?.toLowerCase().trim() === 'available';

  return (
    <div className="detail-page">
      <ToastContainer />
      <button className="back-btn" onClick={() => navigate(-1)}>
         Back
      </button>

      <div className="pet-detail-container">
        <div className="pet-image-wrapper">
          <img
            src={pet.image}
            alt={pet.animalName}
            className="detail-pet-image"
          />
        </div>

        <div className="pet-info">
          <h1>{pet.animalName}</h1>
          <div className="pet-meta">
            <div><span>Status:</span> {pet.animalStatus}</div>
            <div><span>Breed:</span> {pet.breedName}</div>
            <div><span>Shelter:</span> {pet.shelterName}</div>
            <div><span>Age:</span> {pet.age}</div>
            <div><span>Gender:</span> {pet.animalGender === 'female' ? '♀ Female' : '♂ Male'}</div>
          </div>
          <p className="description">{pet.animalHistory}</p>

          <button
            className={`adopt-btn ${hasPendingRequest || !isAvailable ? 'disabled' : ''}`}
            onClick={handleAdopt}
            disabled={hasPendingRequest || adoptLoading || !isAvailable}
            title={
              !isAvailable
                ? 'This pet is not available for adoption.'
                : hasPendingRequest
                ? 'You have already submitted a request for this pet.'
                : ''
            }
          >
            {hasPendingRequest
              ? 'Request Pending'
              : adoptLoading
              ? 'Submitting...'
              : `Adopt ${pet.animalName}`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DetailPage;