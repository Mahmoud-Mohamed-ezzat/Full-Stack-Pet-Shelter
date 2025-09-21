import { Route, Routes } from 'react-router-dom';
import Register from './Pages/Website/Signup';
import Login from './Pages/Website/Login';
import Staffdash from './Pages/Dashboard/Staff/Staffdashboard';
import Pets from './Components/Dashboard/Petsmanage';
import Requests from './Pages/Dashboard/Staff/Requests';
import Admindash from './Pages/Dashboard/Admin/Admindashboard';
import Adminpets from './Pages/Dashboard/Admin/Viewpets';
import Shelters from './Pages/Dashboard/Admin/Manageshelters';
import Categories from './Pages/Dashboard/Admin/Categories';
import DashboardHome from './Pages/Dashboard/Admin/Adminhome';
import Breeds from './Pages/Dashboard/Admin/Breeds';
import Adminrequest from './Pages/Dashboard/Admin/Adminrequests';
import MainPage from './Pages/Website/Mainpage';
import DetailPage from './Pages/Website/Details';
import RequestsPage from './Pages/Website/Userrequests';
import ChatPage from './Pages/Website/Adopterchat';
import Staffchat from './Pages/Dashboard/Staff/Shelterchat';


function App() {
  return (
    <div className="App">
      <Routes>
        <Route path='/register' element={<Register/>}></Route>
        <Route path='/login' element={<Login/>}></Route>
        <Route path='/' element={<Login/>}></Route>

        <Route path='/mainpage' element={<MainPage/>}></Route>
        <Route path='/details/:id' element={<DetailPage/>}></Route>
        <Route path='/userrequests' element={<RequestsPage/>}></Route>
        <Route path='/adpoterchats' element={<ChatPage/>}></Route>

        <Route path='/dashboard/staff' element={<Staffdash/>}>
          <Route path='pets' element={<Pets/>} />
          <Route path='requests' element={<Requests/>} />
          <Route path='shelterchats' element={<Staffchat/>} />
        </Route>

        <Route path='/dashboard/admin' element={<Admindash/>}>
          <Route path='homedash' element={<DashboardHome/>}/>
          <Route path='viewpets' element={<Adminpets/>}/>
          <Route path='accounts' element={<Shelters/>}/>
          <Route path='categories' element={<Categories/>}/>
          <Route path='adminrequests' element={<Adminrequest/>}/>
          <Route path='breeds/:categoryId' element={<Breeds/>}/>
        </Route>
      </Routes>
    </div>
  );
}

export default App;
