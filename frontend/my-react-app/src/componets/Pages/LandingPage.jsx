import React, { useState } from 'react'
import NavBar from '../NavBar'
import SideBar from '../SideBar'
import Userlogin from '../forms/Userlogin'
import ViewMachines from '../forms/ViewMachines'
import AddMechine from '../forms/AddMechine'
import ViewProducts from '../forms/ViewProducts'
import AddProducts from '../forms/AddProducts'
import UserRegister from '../forms/UserRegister'
import WelcomePage from '../WelcomePage'
import { Routes, Route, BrowserRouter } from 'react-router-dom'



const LandingPage = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
   const [isLoggedOut, setIsLoggedOut] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [isMechineAdded, setIsMechineAdded] = useState(false);
  const [isWelcomePage, setIsWelcomePage] = useState(true);
  const [isaddmechine, setIsaddmechine] = useState(false);
  const [isaddproduct, setIsaddproduct] = useState(false);
  const [isviewmechine, setIsviewmechine] = useState(false);
   const [isviewproduct, setIsviewproduct] = useState(false);
  const [isLoggedInready , setisLoggedInready] =useState(false);
  console.log("calling logout"+isLoggedInready);
   


 const handeleisLoggedInready =()=>{
  setisLoggedInready(true);
  console.log("calling logout2");
  
 }

  const ShowhandleLogin = () => {
    setIsLoggedIn(true);
    setIsRegistered(false);
    setIsMechineAdded(false);
    setIsWelcomePage(false);
    setIsaddmechine(false);
    setIsaddproduct(false);
    setIsviewmechine(false);
    setIsviewproduct(false);
    setIsLoggedOut(false);
    setisLoggedInready(false);
  }
   const ShowhandleLogout = () => {
    setIsLoggedIn(false);
    setIsRegistered(false);
    setIsMechineAdded(false);
    setIsWelcomePage(true);
    setIsaddmechine(false);
    setIsaddproduct(false);
    setIsviewmechine(false);
    setIsviewproduct(false);
    setIsLoggedOut(false);
    setisLoggedInready(false);
     localStorage.removeItem('token');
     
      }


  const ShowhandleRegister = () => {
    setIsRegistered(true);
    setIsLoggedIn(false);
    setIsMechineAdded(false);
    setIsWelcomePage(false);
    setIsaddmechine(false);
    setIsaddproduct(false);
    setIsviewmechine(false);
    setIsviewproduct(false);
    setIsLoggedOut(false);
    setisLoggedInready(false);
   
  }

  const ShowhandleWelcome = () => {
    setIsMechineAdded(false);
    setIsRegistered(false);
    setIsLoggedIn(false);
    setIsWelcomePage(true);
    setIsaddmechine(false);
    setIsaddproduct(false);
    setIsviewmechine(false);
    setIsviewproduct(false);
    setIsLoggedOut(false);
    setisLoggedInready(false);

  }
  const ShowhandleAddMechine = () => {
    setIsaddmechine(true);
    setIsMechineAdded(false);
    setIsRegistered(false);
    setIsLoggedIn(false);
    setIsWelcomePage(false);
    setIsaddproduct(false);
    setIsviewmechine(false);
     setIsviewproduct(false);
     setIsLoggedOut(false);
    

  }

   const ShowhandleViewMechine = () => {
    setIsaddmechine(false);
    setIsMechineAdded(false);
    setIsRegistered(false);
    setIsLoggedIn(false);
    setIsWelcomePage(false);
    setIsaddproduct(false);
    setIsviewmechine(true);
     setIsviewproduct(false);
     setIsLoggedOut(false);
     

  }

    const ShowhandleAddProduct = () => {
    setIsMechineAdded(false);
    setIsRegistered(false);
    setIsLoggedIn(false);
    setIsWelcomePage(false);
    setIsaddmechine(false);
    setIsaddproduct(true);
    setIsviewmechine(false);
     setIsviewproduct(false);
     setIsLoggedOut(false);
     
  }

  const ShowhandleViewProduct = () => {
    setIsaddmechine(false);
    setIsMechineAdded(false);
    setIsRegistered(false);
    setIsLoggedIn(false);
    setIsWelcomePage(false);
    setIsaddproduct(false);
    setIsviewmechine(false);
    setIsviewproduct(true);
    setIsLoggedOut(false);
   


  }
  


    return (
      <>
        <section className="landingsection">
          {console.log("calling logout1"+ isLoggedInready)}
          
          <NavBar isLoggedInready={isLoggedInready} ShowhandleLogin={ShowhandleLogin} ShowhandleLogout={ShowhandleLogout} ShowhandleRegister={ShowhandleRegister} />
          {console.log("calling logout2"+ isLoggedInready)}
          <section className="landcollection">
            <SideBar isLoggedInready={isLoggedInready} ShowhandleViewProduct={ShowhandleViewProduct} ShowhandleAddMechine={ShowhandleAddMechine} ShowhandleAddProduct={ShowhandleAddProduct} ShowhandleViewMechine={ShowhandleViewMechine}/>
            {console.log("calling logout3"+ isLoggedInready)}
            {isLoggedIn && <Userlogin ShowhandleWelcome={ShowhandleWelcome} handeleisLoggedInready={handeleisLoggedInready} />}
             {console.log("calling logout4"+ isLoggedInready)}
            {isRegistered && <UserRegister />}
            {isWelcomePage && <WelcomePage />}
            {isaddmechine && <AddMechine  />}
            {isaddproduct && <AddProducts/>}
            {isviewmechine && <ViewMachines/>}
            {isviewproduct && <ViewProducts/>}



          </section>


        </section>
      </>

    )
  }

  export default LandingPage