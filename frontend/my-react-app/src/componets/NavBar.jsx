import React from 'react';

const NavBar = ({  isLoggedInready,  ShowhandleLogin,  ShowhandleRegister,  ShowhandleLogout,}) => {
  console.log(isLoggedInready);
  return (
    <div className="navSection">

      <div className="companyLogo">
        Company Logo
      </div>

      <div className="navLinks">

        {!isLoggedInready && (
          <>
            <span
              onClick={ShowhandleLogin}
              style={{ cursor: 'pointer' }}
            >
              Login
            </span>

            <span> / </span>

            <span
              onClick={ShowhandleRegister}
              style={{ cursor: 'pointer' }}
            >
              Register
            </span>
          </>
        )}

        {isLoggedInready && (
          <span
            onClick={ShowhandleLogout}
            style={{ cursor: 'pointer' }}
          >
            Logout
          </span>
        )}

      </div>

    </div>
  );
};

export default NavBar;