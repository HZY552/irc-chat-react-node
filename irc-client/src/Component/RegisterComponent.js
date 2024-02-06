import axios from 'axios';
import React, { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';

function Register(){
    const [email, setEmail] = useState("");
    const [nickname, setNickname] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [checkBox, setCheckBox] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const navigate = useNavigate();


    const [isButtonDisabled, setIsButtonDisabled] = useState(true);

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        if (name === "email") {
            setEmail(value);
        } else if (name === "nickname") {
            setNickname(value);
        } else if (name === "password") {
            setPassword(value);
        } else if (name === "confirmPassword") {
            setConfirmPassword(value);
        }
    };
    
    const handleButtonClick = () => {
        axios.post("http://localhost:4000/register", {
            email: email,
            nickname: nickname,
            password: password
        }, {
            withCredentials: false // 设置为 false，不发送凭证
        })
            .then(response => {
                console.log(response.data.message);
                setSuccess(response.data.message);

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

    const handleClearError = () => {
        // 清除错误消息
        setError("");
    };

    const handleClearSuccess = () => {
        setSuccess("");
        navigate('/login');
    };

    useEffect(() => {
        const isValid =
            email.trim() !== "" &&
            nickname.trim() !== "" &&
            password.trim() !== "" &&
            password === confirmPassword &&
            checkBox;

        setIsButtonDisabled(!isValid);
    }, [email, nickname, password, confirmPassword, checkBox]);

    return (
        <main className="form-signin w-100 d-flex flex-column justify-content-center align-content-center m-auto h-100-f font-login">
            <div
                className={`w-100 element-centre d-flex flex-column justify-content-center align-content-center gap-4 background-element login-width box-border }`}>

                <h1 className="h3 mb-3 fw-normal text-center text-white">Créer un compte</h1>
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
                {success && (
                <div className={`success-box ${success ? 'show' : ''}`}>
                    <div className="success-container">
                        <div className="error-button-container">
                            <button className="success-button btn btn-secondary" onClick={handleClearSuccess}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="currentColor"
                                    className="bi bi-x-lg" viewBox="0 0 16 16">
                                    <path
                                        d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z"/>
                                </svg>
                            </button>
                        </div>
                        <p>{success}</p>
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
                        name="nickname"
                        value={nickname}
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
                <div className="form-floating">
                    <input
                        type="password"
                        className="form-control"
                        name="confirmPassword"
                        value={confirmPassword}
                        onChange={handleInputChange}
                        placeholder="Password"
                    />
                    <label htmlFor="floatingPassword">Confirmez à nouveau le mot de passe</label>
                </div>
                <div className="form-check">
                    <input
                        className="form-check-input"
                        type="checkbox"
                        value="checkBox"
                        onChange={() => setCheckBox(!checkBox)}
                        id="flexCheckDefault"
                    />
                    <label className="form-check-label text-w text-p" htmlFor="flexCheckDefault">
                        J'ai lu et accepté{" "}
                        <a href="/" className="text-w text-p text-b">
                            les Conditions d'Utilisation
                        </a>
                        .
                    </label>
                </div>

                <button
                    className="btn btn-primary w-100 py-2"
                    type="submit"
                    onClick={handleButtonClick}
                    disabled={isButtonDisabled}
                >
                    Continuer
                </button>
                <a href="/login" className="text-w text-p style-a">Tu as déjà un compte ?</a>
            </div>
        </main>
    );
}

export default Register;