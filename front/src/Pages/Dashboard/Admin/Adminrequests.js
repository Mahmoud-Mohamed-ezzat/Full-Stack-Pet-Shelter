import { useState, useEffect } from 'react';
import 'react-toastify/dist/ReactToastify.css';
import '../../Dashboard/Dashboard.css';
import axiosInstance from '../../../config/axious';

export default function Adminrequest(){
    const [requests, setRequests] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        axiosInstance.get('/api/Requests')
          .then((response) => {
            setRequests(response.data);
            console.log(response);
          })
          .catch(() => {
            setError("Failed to load requests");
          });
      }, []);
    
      return (
        <div className="requests-container">
          
          <h1>Adoption Requests</h1>
          
          <div className="requests-list">
            {requests.length > 0 ? (
              requests.map(request => (
                <div key={request.id} className="request-card">
                   {request.animalImage ? (
                  <img
                    src={request.animalImage}
                    alt={request.animalName}
                    style={{width:'100%'}}
                  />
                ) : (
                  "No Photo"
                )}
                  <p><strong>Username:</strong> {request.adopterName}</p>
                  <p><strong>Sheltername:</strong> {request.shelterName}</p>
                  <p><strong>Pet Name:</strong> {request.animalName}</p>
                  <p><strong>Status:</strong> {request.requestStatus}</p>
                  <p><strong>interviewDate:</strong> {request.interviewDate}</p>
                </div>
              ))
            ) : (
              <p>No requests found</p>
            )}
          </div>
        </div>
      )
}