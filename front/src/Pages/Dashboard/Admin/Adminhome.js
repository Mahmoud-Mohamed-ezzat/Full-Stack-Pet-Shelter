import { useEffect, useState } from 'react';
import axiosInstance from '../../../config/axious';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PieController } from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

// Register ChartJS components - IMPORTANT: Add PieController
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PieController // This is required for pie charts to work
);

// Enhanced PieChart Component with error handling
const PieChart = ({ data }) => {
  const options = {
    plugins: {
      legend: {
        position: 'right',
      },
    },
    maintainAspectRatio: false,
  };

  // Add validation for empty data
  if (!data?.labels?.length || !data?.datasets?.[0]?.data?.length) {
    return (
      <div style={{ 
        height: '300px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        border: '1px dashed #ccc',
        borderRadius: '8px'
      }}>
        <p>No data available for pie chart</p>
      </div>
    );
  }

  return (
    <div style={{ height: '300px', width: '100%' }}>
      <Pie data={data} options={options} />
    </div>
  );
};

// BarChart Component remains the same
const BarChart = ({ data }) => {
  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
    maintainAspectRatio: false,
  };

  return (
    <div style={{ height: '300px' }}>
      <Bar options={options} data={data} />
    </div>
  );
};

// Updated Main Dashboard Component
export default function DashboardHome() {
  const [stats, setStats] = useState({
    totalPets: 0,
    adoptions: 0,
    categories: 0,
    shelters: 0
  });
  const [pieData, setPieData] = useState({
    labels: [],
    datasets: [{
      data: [],
      backgroundColor: [],
      borderWidth: 0,
    }]
  });
  const [barData, setBarData] = useState({
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'],
    datasets: [{
      label: 'Adoptions',
      data: [],
      backgroundColor: 'rgba(54, 162, 235, 0.7)',
      borderRadius: 5,
    }]
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Color palette for charts
  const colors = [
    '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
    '#FF9F40', '#8AC24A', '#EA5F89', '#00ACC1', '#7E57C2'
  ];

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch all data in parallel
        const [
          totalPetsRes, 
          adoptionsRes, 
          categoriesRes, 
          sheltersRes,
          petsByCategoryRes
        ] = await Promise.all([
          axiosInstance.get('/api/DashBoard/Animals'),
          axiosInstance.get('/api/DashBoard/Adoptions'),
          axiosInstance.get('/api/DashBoard/Categories'),
          axiosInstance.get('/api/DashBoard/Shelters'),
          axiosInstance.get('/api/DashBoard/TotalPetsByCategory')
        ]);

        // Update stats
        setStats({
          totalPets: totalPetsRes.data,
          adoptions: adoptionsRes.data,
          categories: categoriesRes.data,
          shelters: sheltersRes.data
        });

        // Update pie chart data with better error handling
        if (petsByCategoryRes.data && Array.isArray(petsByCategoryRes.data)) {
          console.log('TotalPetsByCategory data:', petsByCategoryRes.data); // Debug log

          const hasValidData = petsByCategoryRes.data.some(item => 
            Number(item.animalCount) > 0 && !!item.categoryName
          );

          if (hasValidData) {
            setPieData({
              labels: petsByCategoryRes.data.map(item => item.categoryName || 'Uncategorized'),
              datasets: [{
                data: petsByCategoryRes.data.map(item => Number(item.animalCount) || 0),
                backgroundColor: petsByCategoryRes.data.map((_, index) => 
                  colors[index % colors.length]
                ),
                borderWidth: 0,
              }]
            });
          } else {
            // Set empty state data if no valid data exists
            setPieData({
              labels: ['No Data'],
              datasets: [{
                data: [1],
                backgroundColor: ['#eeeeee'],
                borderWidth: 0,
              }]
            });
          }
        }

      } catch (err) {
        setError(err.message);
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Loading and error states remain the same
  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading dashboard data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <div className="error-icon">⚠️</div>
        <h3>Error loading dashboard</h3>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <h1 className="dashboard-title">Shelter Analytics Dashboard</h1>
      
      <div className="stats-cards">
        <div className="stat-card">
          <h3>Total Pets</h3>
          <p>{stats.totalPets.toLocaleString()}</p>
          <div className="card-icon">🐾</div>
        </div>
        <div className="stat-card">
          <h3>Adoptions</h3>
          <p>{stats.adoptions.toLocaleString()}</p>
          <div className="card-icon">🏠</div>
        </div>
        <div className="stat-card">
          <h3>Categories</h3>
          <p>{stats.categories.toLocaleString()}</p>
          <div className="card-icon">🗂</div>
        </div>
        <div className="stat-card">
          <h3>Shelters</h3>
          <p>{stats.shelters.toLocaleString()}</p>
          <div className="card-icon">🏢</div>
        </div>
      </div>
      
      <div className="chart-row">
        <div className="chart-container">
          <h3>Pet Categories</h3>
          <PieChart data={pieData} />
        </div>
        <div className="chart-container">
          <h3>Monthly Adoptions</h3>
          <BarChart data={barData} />
        </div>
      </div>
    </div>
  );
}
