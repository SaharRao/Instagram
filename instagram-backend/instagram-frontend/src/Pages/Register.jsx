import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios"; // 👈 Make sure to npm install axios in frontend terminal

function Register() {
  // 1. Create state variables to hold input values
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  // States to handle feedback messages for the user
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // 2. Function that runs when the user clicks "Register"
  const handleRegister = async (e) => {
    e.preventDefault(); // Prevents the browser from reloading the page
    setSuccessMessage("");
    setErrorMessage("");

    try {
      // 🎯 This sends the data directly to your NestJS database registration route!
      const response = await axios.post("http://localhost:3000/users/register", {
  name: name,
  email: email,
  password: password,
});

      if (response.status === 201) {
        setSuccessMessage("Account created successfully! 🎉 Check pgAdmin!");
        // Clear input fields after successful registration
        setName("");
        setEmail("");
        setPassword("");
      }
    } catch (error) {
      console.error("Registration error:", error);
      // Display specific server error or a fallback message
      setErrorMessage(
        error.response?.data?.message || "Something went wrong. Is your NestJS backend running?"
      );
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.logo}>Instagram</h1>

        {/* Wrap inputs inside a form to manage submissions nicely */}
        <form onSubmit={handleRegister}>
          <input
            type="text"
            placeholder="Name"
            value={name} // Links input value to state
            onChange={(e) => setName(e.target.value)} // Updates state when typing
            style={styles.input}
            required
          />

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
            required
          />

          <button type="submit" style={styles.button}>
            Register
          </button>
        </form>

        {/* 3. Dynamic feedback text displays */}
        {successMessage && <p style={{ color: "green", marginTop: "15px" }}>{successMessage}</p>}
        {errorMessage && <p style={{ color: "red", marginTop: "15px" }}>{errorMessage}</p>}

        <p style={{ marginTop: "20px" }}>
          Already have account?{" "}
          <Link to="/">Login</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fafafa", // Added a slight grey background like Instagram
  },
  card: {
    width: "350px",
    background: "white",
    padding: "30px",
    border: "1px solid #dbdbdb",
    textAlign: "center",
    borderRadius: "3px", // Soft corners like IG input forms
  },
  logo: {
    marginBottom: "20px",
    fontFamily: "sans-serif",
    fontWeight: "600",
  },
  input: {
    width: "100%",
    padding: "10px",
    marginBottom: "10px",
    border: "1px solid #dbdbdb",
    borderRadius: "3px",
    backgroundColor: "#fafafa",
    boxSizing: "border-box", // Prevents input from sticking past the card borders
  },
  button: {
    width: "100%",
    padding: "10px",
    background: "#0095f6",
    color: "white",
    border: "none",
    borderRadius: "4px",
    fontWeight: "bold",
    cursor: "pointer",
    marginTop: "5px",
  },
};

export default Register;