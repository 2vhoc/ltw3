import React, { useState, useEffect } from "react";
import { AppBar, Toolbar, Typography, Checkbox, FormControlLabel, Button } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import { API_URL } from "../../config";

import "./styles.css";

/**
 * Define TopBar, a React component of Project 4.
 */
function TopBar({ advancedMode, setAdvancedMode, loggedInUser, setLoggedInUser }) {
  const location = useLocation();
  const navigate = useNavigate();

  const pathParts = location.pathname.split('/');
  const viewType = pathParts[1]; 
  const userId = pathParts[2];   

  const [contextText, setContextText] = useState("");

  useEffect(() => {
    if (userId) {
      fetchModel("/user/" + userId).then((user) => {
        if (user) {
          if (viewType === "users") {
            setContextText(user.first_name + " " + user.last_name);
          } else if (viewType === "photos") {
            setContextText("Photos of " + user.first_name + " " + user.last_name);
          }
        }
      }).catch((err) => console.error("Error fetching user for TopBar:", err));
    } else {
      setContextText("");
    }
  }, [userId, viewType]);

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/admin/logout`, { method: "POST", credentials: "include" });
      setLoggedInUser(null);
      navigate("/");
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  const handleUploadPhoto = async (event) => {
    event.preventDefault();

    if (event.target.files.length > 0) {
      const formData = new FormData();
      formData.append("photo", event.target.files[0]);

      try {
        const response = await fetch(`${API_URL}/photos/new`, {
          method: "POST",
          body: formData,
          credentials: "include"
        });
        if (response.ok) {
          navigate(`/photos/${loggedInUser._id}`);
          window.dispatchEvent(new Event("photoUploaded"));
        } else {
          const errorText = await response.text();
          alert(errorText || "Failed to upload photo");
        }
      } catch (err) {
        console.error("Upload error", err);
      }

      event.target.value = "";
    }
  };

  return (
    <AppBar className="topbar-appBar" position="absolute">
      <Toolbar>
        <Typography variant="h5" color="inherit">
          Vũ Văn Học
        </Typography>

        <FormControlLabel 
          control={
            <Checkbox 
              checked={advancedMode || false} 
              onChange={(e) => setAdvancedMode(e.target.checked)} 
              style={{color: "white", marginLeft: "20px"}} 
            />
          } 
          label="Enable Advanced Features" 
        />

        <div style={{ flexGrow: 1 }}></div>

        <Typography variant="h5" color="inherit" style={{ marginRight: '20px' }}>
          {contextText}
        </Typography>

        {loggedInUser ? (
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant="h6" style={{ marginRight: '15px' }}>
              Hi {loggedInUser.first_name}
            </Typography>
            <Button variant="contained" component="label" style={{ marginRight: '15px' }}>
              Add Photo
              <input type="file" accept="image/*" hidden onChange={handleUploadPhoto} />
            </Button>
            <Button variant="contained" color="secondary" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        ) : (
          <Button variant="contained" onClick={() => navigate("/")}>
            Login
          </Button>
        )}

      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
