const { default: axios } = require("axios");

exports.commandes = async (req,res,next) =>{
    axios.post("http://localhost:4000/update_user_nickname", {
        nickname: "user1"
    }, {
        withCredentials: false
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
    })
};
