import { useEffect, useState } from "react";
import jwt_decode from "jwt-decode";
import { useDispatch } from "react-redux";
import { changeState } from "../redux/AuthSlice";
import { JWTDecodedContent } from "../types";

function useAuthenticateFromMemory() {
    const [authenticated, setAuthenticated] = useState(false);
    const dispatch = useDispatch();

    useEffect(() => {
        const authTokens = localStorage.getItem("authTokens");
        console.log(authTokens);
        if (!authTokens) return;

        const encoded_tokens = JSON.parse(authTokens);
        const token: JWTDecodedContent = jwt_decode(encoded_tokens.access);

        dispatch(
            changeState({
                user_name: token.username,
                user_id: token.user_id,
                access_token: encoded_tokens.access,
                refresh_token: encoded_tokens.refresh
            })
        );

        setAuthenticated(true);
    });

    return authenticated;
}

export default useAuthenticateFromMemory;
