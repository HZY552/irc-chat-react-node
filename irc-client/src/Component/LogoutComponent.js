import axios from "axios";

function Logout(){
    axios.get("http://localhost:4000/logout")
        .then(response => {
            console.log(response.data);
            document.cookie = `userId=`;
            document.cookie = `_token=`;
            window.location.href = "/";
        })
        .catch(error => {
            console.log(error);
        });
    
}

export default Logout;