import React, {useEffect, useState} from "react";
import axios from 'axios';

function Login(){
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isButtonDisabled, setIsButtonDisabled] = useState(true);
    const [error, setError] = useState("");

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        if (name === "email") {
            setEmail(value);
        }  else if (name === "password") {
            setPassword(value);
        }
    };

    const handleClearError = () => {
        // 清除错误消息
        setError("");
    };

    const handleButtonClick = () => {
        axios.post("http://192.168.56.1:4000/login", {
            email: email,
            password: password
        }, {
            withCredentials: false // 设置为 false，不发送凭证
        })
            .then(response => {
                console.log(response.data);
            })
            .catch(error => {
                if (error.response && error.response.data && error.response.data.message) {
                    const errorMessage = error.response.data.message;
                    setError(errorMessage);
                } else {
                    setError(error.message);
                }
            });
    };

    useEffect(() => {
        const isValid =
            email.trim() !== "" &&
            password.trim() !== "";

        setIsButtonDisabled(!isValid);
    }, [email, password]);

    return (
        <main className="form-signin w-100 d-flex flex-column justify-content-center align-content-center m-auto h-100-f font-login">
        <div
            className={`w-100 element-centre d-flex flex-column justify-content-center align-content-center gap-4 background-element login-width box-border }`}>

            <h1 className="h3 mb-3 fw-normal text-center text-white">Se connecter</h1>
            {error && (
                <div className={`error-box ${error ? 'show' : ''}`}>
                    <div className="error-container">
                        <div className="error-button-container">
                            <button className="error-button btn btn-secondary" onClick={handleClearError}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor"
                                     className="bi bi-x-lg" viewBox="0 0 16 16">
                                    <path
                                        d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z"/>
                                </svg>
                            </button>
                        </div>
                        <p>{error}</p>
                    </div>
                </div>
            )}

            <div className="form-floating">
                <input
                    type="email"
                    className="form-control"
                    name="email"
                    value={email}
                    onChange={handleInputChange}
                    placeholder="name@example.com"/>
                <label htmlFor="floatingInput">E-mail</label>
            </div>
            <div className="form-floating">
                <input
                    type="text"
                    className="form-control"
                    name="username"
                    //value={username}
                    onChange={handleInputChange}
                    placeholder="Nom d'utilisateur"
                />
                <label htmlFor="floatingInput">Nom d'utilisateur</label>
            </div>
            <div className="form-floating">
                <input
                    type="password"
                    className="form-control"
                    name="password"
                    value={password}
                    onChange={handleInputChange}
                    placeholder="Password"
                />
                <label htmlFor="floatingPassword">Mot de passe</label>
            </div>
            

            <button
                className="btn btn-primary w-100 py-2"
                type="submit"
                onClick={handleButtonClick}
                disabled={isButtonDisabled}
            >
                Continuer
            </button>
            
        </div>
    </main>
    );

}


export default Login;