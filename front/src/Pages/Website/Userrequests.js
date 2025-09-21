import React, { useState, useEffect } from 'react';
import '../Website/requests.css';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import axiosInstance from "../../config/axious";
import { useNavigate } from 'react-router-dom';

export default function RequestsPage() {
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]);
  const navigate = useNavigate();

  const fetchRequests = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      if (!user?.id) {
        toast.error('Please login first');
        return navigate('/login');
      }

      const response = await axiosInstance.get(`/api/Requests/Adopter/${user.id}`);
      setRequests(response.data);
    } 
    catch (error) {
      console.error("Cancellation error:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      toast.error(error.response?.data?.message || "Failed to cancel request");
    }
    
     finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleCancelRequest = async (requestId) => {
    try {
      await axiosInstance.delete(`/api/Requests/${requestId}`);
      setRequests(prev => prev.filter(r => r.id !== requestId));
      toast.success("Request cancelled successfully");
    } catch (error) {
      console.error("Cancellation error:", error);
      toast.error("Failed to cancel request");
    }
  };

  const RequestBox = ({ request, onCancel }) => {
    const {
      id,
      animalName,
      animalImage,
      shelterName,
      shelterAddress,
      requestStatus,
      interviewDate
    } = request;
  
  
    const formatStatus = (status) => {
      switch(status.toLowerCase()) {
        case 'rejected':
          return '❌ Rejected';
        case 'pending':
          return '⏳ Pending';
        case 'accepted':
          return interviewDate 
            ? `✅ Accepted (Interview: ${new Date(interviewDate).toLocaleDateString()})`
            : '✅ Accepted';
        default:
          return status;
      }
    };
  
    return (
      <div className="request-item">
        <div className="request-image-container">
          <img
            src={animalImage}
            alt={animalName}
            className="request-image"
          />
        </div>
        
        <div className="request-details">
          <h3 className="pet-name">{animalName}</h3>
          <div className="shelter-info">
            <span className="shelter-name">{shelterName}</span>
            <span className="shelter-address">{shelterAddress}</span>
          </div>
          <span className="date">{interviewDate}</span>
          <div className={`status-badge ${requestStatus.toLowerCase()}`}>
            {formatStatus(requestStatus)}
          </div>
          {requestStatus.toLowerCase() === 'pending' && (
            <button 
              className="cancel-btn"
              onClick={() => onCancel(id)}
            >
              Cancel Request
            </button>
          )}
        </div>
      </div>
    );
  };
  
  if (loading) return <div className="loading">Loading requests...</div>;
  
  return (
    <div className="requests-container">
      <ToastContainer />
      <div className="requests-header">
        <h2 className="requests-title">Your Adoption Requests</h2>
        <button 
          className="back-to-pets"
          onClick={() => navigate(-1)}
        >
          Back to Pets
        </button>
      </div>
      
      {requests.length === 0 ? (
        <div className="no-requests">No adoption requests found</div>
      ) : (
        <div className="requests-list">
          {requests.map((request) => (
            <RequestBox 
              key={request.id} 
              request={request} 
              onCancel={handleCancelRequest} 
            />
          ))}
        </div>
      )}
    </div>
  );
}  

