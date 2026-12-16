import React from 'react'

const SideBar = ( { isLoggedInready, ShowhandleAddMechine, ShowhandleAddProduct ,ShowhandleViewMechine ,ShowhandleViewProduct }) => {
  return (
    <>
    
    <div className="sideBarSection">
      
      <ul>
        <li onClick={ShowhandleAddMechine}>Add Meachine</li>
        <li onClick={ShowhandleViewMechine}>View Meachine</li>
        <li onClick={ShowhandleAddProduct}>Add Product</li>
        <li onClick={ShowhandleViewProduct}>View Product</li>


      </ul>

      

    </div>
   
    </>
  )
}

export default SideBar