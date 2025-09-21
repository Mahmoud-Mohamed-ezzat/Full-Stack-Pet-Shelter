import { useState, useEffect } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../../Dashboard/Dashboard.css';
import axiosInstance from '../../../config/axious';

export default function Requests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [interviewDate, setInterviewDate] = useState('');
  const [shelterStaffId, setShelterStaffId] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      setError('User not found in localStorage');
      setLoading(false);
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    if (!parsedUser.id) {
      setError('Shelter staff ID is missing');
      setLoading(false);
      return;
    }

    setShelterStaffId(parsedUser.id);

    const fetchRequests = async () => {
      try {
        const response = await axiosInstance.get(`/api/Requests/Shelter/${parsedUser.id}`);
        setRequests(response.data);
      } catch (err) {
        setError(err.message);
        toast.error('Failed to fetch requests');
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  const handleAccept = (request) => {
    setSelectedRequest(request);
  };

  const handleReject = async (requestId) => {
    try {
      await axiosInstance.put(`/api/Requests/Reject/${requestId}`, {
        rejectedBy: shelterStaffId
      });
      setRequests(prev => prev.filter(req => req.id !== requestId));
      toast.success(`Request #${requestId} has been rejected successfully!`);
    } catch (err) {
      toast.error(`Failed to reject request: ${err.message}`);
    }
  };

  const handleSubmitInterview = async () => {
    if (!interviewDate) {
      toast.error('Please select interview date and time');
      return;
    }

    try {
      await axiosInstance.put(`/api/Requests/Approve/${selectedRequest.id}`, {
        interviewDate: new Date(interviewDate).toISOString(),
        scheduledBy: shelterStaffId
      });

      toast.success(`Interview scheduled for Request #${selectedRequest.id} on ${new Date(interviewDate).toLocaleString()}`);

      setRequests(prev =>
        prev.map(req =>
          req.id === selectedRequest.id
            ? { ...req, requestStatus: 'Approved', interviewDate }
            : req
        )
      );

      setSelectedRequest(null);
      setInterviewDate('');
    } catch (err) {
      toast.error(`Failed to schedule interview: ${err.message}`);
    }
  };

  if (loading) return <div>Loading requests...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="requests-container">
      <ToastContainer 
        position="top-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={true} 
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />

      <h1>Adoption Requests</h1>

      <div className="requests-list">
        {requests.length > 0 ? (
          requests.map(request => (
            <div
              key={request.id}
              className={`request-card ${request.requestStatus === 'Approved' ? 'disabled-card' : ''}`}
            >
              <h3>Request #{request.id}</h3>
              {request.animalImage ? (
                  <img
                    src={request.animalImage}
                    alt={request.animalName}
                    style={{
                      width: "100%",
                      height: "200px",
                      objectFit: "cover",
                      borderRadius: "6px",
                    }}
                  />
                ) : (
                  "No Photo"
                )}
              <p><strong>adopterName:</strong> {request.adopterName}</p>
              <p><strong>Animal Name:</strong> {request.animalName}</p>
              <p><strong>Status:</strong> {request.requestStatus}</p>

              <div className="buttons-container">
                <button
                  className="accept-btn"
                  onClick={() => handleAccept(request)}
                  disabled={request.requestStatus === 'Approved'}
                >
                  Schedule Interview
                </button>
                <button
                  className="reject-btn"
                  onClick={() => handleReject(request.id)}
                  disabled={request.requestStatus === 'Approved'}
                >
                  Reject
                </button>
              </div>
            </div>
          ))
        ) : (
          <p>No requests found</p>
        )}
      </div>

      {selectedRequest && (
        <div className="modal-overlay">
          <div className="interview-modal">
            <h2>Schedule Interview for Request #{selectedRequest.id}</h2>
            <p>Animal Name: {selectedRequest.animalName}</p>
            <p>Requested by: {selectedRequest.adopterName}</p>

            <label>
              Interview Date & Time:
              <input 
                type="datetime-local" 
                value={interviewDate}
                onChange={(e) => setInterviewDate(e.target.value)}
                required
              />
            </label>

            <div className="modal-buttons">
              <button onClick={handleSubmitInterview}>Confirm Interview</button>
              <button onClick={() => setSelectedRequest(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
