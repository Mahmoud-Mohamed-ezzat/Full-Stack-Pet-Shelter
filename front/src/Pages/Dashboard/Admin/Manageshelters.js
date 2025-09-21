import { useEffect, useState } from "react";
import { toast, Toaster } from "react-hot-toast";
import '../../Dashboard/Dashboard.css';
import axiosInstance from "../../../config/axious";

export default function Shelters() {
  const [shelters, setShelters] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    axiosInstance.get('/api/ShelterStaff')
      .then((response) => {
        setShelters(response.data);
        console.log(response);
      })
      .catch(() => {
        setError("Failed to load accounts");
      });
  }, []);

  const [showModal, setShowModal] = useState(false);
  const [newShelter, setNewShelter] = useState({
    name: "",
    address: "",
    email: "",
    Phonenumber: "",
    password: "",
  });

  const [editIndex, setEditIndex] = useState(null);

  const handleDelete = (id) => {
    axiosInstance.delete(`/api/ShelterStaff/${id}`)
      .then(() => {
        setShelters(shelters.filter(shelter => shelter.id !== id));
      })
      .catch(() => setError('Failed to delete product'));
  };

  const handleEdit = (index) => {
    setEditIndex(index);
    const { password, ...rest } = shelters[index];
    setNewShelter({ ...rest, password: "" });
    setShowModal(true);
  };

  const handleChange = (e) => {
    setNewShelter({ ...newShelter, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const { name, address, email, Phonenumber, password } = newShelter;

    if (!name || !address || !email || !Phonenumber) {
      toast.error("Please fill all fields.");
      return;
    }

    if (editIndex === null && password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }

    if (editIndex !== null) {
      const id = shelters[editIndex].id;

      axiosInstance.put(`/api/ShelterStaff/Update/${id}`, {
        userName: name,
        shelterAddress: address,
        email,
        phoneNumber: Phonenumber,
      })
        .then(() => {
          const updated = [...shelters];
          updated[editIndex] = { ...updated[editIndex], userName: name, shelterAddress: address, email, phoneNumber: Phonenumber };
          setShelters(updated);
          toast.success("Shelter updated!");
          setShowModal(false);
          setEditIndex(null);
          setNewShelter({ name: "", address: "", email: "", Phonenumber: "", password: "" });
        })
        .catch(() => toast.error("Failed to update shelter"));
    } else {
      axiosInstance.post('/api/ShelterStaff/RegisterShelterstaff', {
        userName: name,
        shelterAddress: address,
        email,
        phoneNumber: Phonenumber,
        password,
      })
        .then((response) => {
          const newShelter = response.data;
          setShelters([...shelters, newShelter]);
          toast.success("Shelter added!");
          setNewShelter({ name: "", address: "", email: "", Phonenumber: "", password: "" });
          setEditIndex(null);
          setShowModal(false);
        })
        .catch(() => {
          toast.error("Failed to add shelter");
        });
    }
  };

  const overlayStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    animation: "fadeIn 0.3s ease-in-out",
  };

  const modalStyle = {
    backgroundColor: "#fff",
    padding: "30px",
    borderRadius: "16px",
    width: "400px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
    animation: "scaleIn 0.3s ease-in-out",
  };

  const styleTag = `
    @keyframes fadeIn {
      from { opacity: 0 }
      to { opacity: 1 }
    }
    @keyframes scaleIn {
      from { transform: scale(0.95); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
    input {
      width: 100%;
      padding: 8px;
      border: 1px solid #ddd;
      border-radius: 6px;
      margin-top: 5px;
    }
    form button {
      padding: 8px 16px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: bold;
    }
    form button[type="submit"] {
      background-color: #4CAF50;
      color: white;
    }
    form button[type="button"] {
      background-color: #f44336;
      color: white;
    }
  `;

  return (
    <div className="table-container" style={{ width: "100%", textAlign: "center" }}>
      <style>{styleTag}</style>
      <Toaster position="top-center" />
      <h1 className="table-title">Shelters Accounts</h1>

      <table className="pets-table" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Address</th>
            <th>Email</th>
            <th>Phone Number</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {shelters.map((shelter, index) => (
            <tr key={shelter.id}>
              <td>{shelter.userName}</td>
              <td>{shelter.shelterAddress}</td>
              <td>{shelter.email}</td>
              <td>{shelter.phoneNumber}</td>
              <td>
                <button className="edit-button" onClick={() => handleEdit(index)}>Edit</button>
                <button className="del-button" onClick={() => handleDelete(shelter.id)} style={{ marginLeft: "8px" }}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: "20px" }}>
        <button className="add-button" onClick={() => setShowModal(true)}>Create Shelter Account</button>
      </div>

      {showModal && (
        <div style={overlayStyle}>
          <div style={modalStyle}>
            <h2>{editIndex !== null ? "Edit Shelter" : "Add New Shelter"}</h2>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {['name', 'address', 'email', 'Phonenumber'].map((field) => (
                <div key={field}>
                  <label style={{ fontWeight: "bold" }}>
                    {field.charAt(0).toUpperCase() + field.slice(1)}
                  </label>
                  <input
                    type="text"
                    name={field}
                    value={newShelter[field]}
                    onChange={handleChange}
                    required
                  />
                </div>
              ))}
              {editIndex === null && (
                <div>
                  <label style={{ fontWeight: "bold" }}>Password</label>
                  <input
                    type="password"
                    name="password"
                    value={newShelter.password}
                    onChange={handleChange}
                    required
                  />
                </div>
              )}
              <div style={{ display: "flex", justifyContent: "space-between" }}>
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
