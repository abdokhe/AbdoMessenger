import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import SignUp from "./pages/SignUp";
import Login from "./pages/Login";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "./redux/store";
import { HTTPSTATUS, JWTAPIresponse, JWTDecodedContent } from "./types";
import jwt_decode from "jwt-decode";
import { changeState } from "./redux/AuthSlice";

const authDefault = {
  authenticated: false,
  user_name: undefined,
  user_id: undefined,
  access_token: undefined,
  refresh_token: undefined
};

function App() {
  const authState = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();

  async function refreshTokens() {
    if (!authState.refresh_token || !authState.authenticated) {
      dispatch(changeState(authDefault));
      return;
    }

    const req = await fetch("http://127.0.0.1:8000/api/token/refresh/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        refresh: authState.refresh_token
      })
    });

    const data: JWTAPIresponse = await req.json();
    if (req.status === HTTPSTATUS.SuccessOK) {
      const user_info: JWTDecodedContent = jwt_decode(data.access);

      dispatch(
        changeState({
          authenticated: true,
          user_name: user_info.username || authState.user_name,
          user_id: user_info.user_id,
          access_token: data.access,
          refresh_token: data.refresh
        })
      );
    }
    // if not authorized
    else if (req.status === HTTPSTATUS.ClientErrorUnauthorized) {
      dispatch(changeState(authDefault));
    }
  }
  const refresh = () => {
    if (authState.authenticated) refreshTokens();
  };

  useEffect(() => {
    // update tokens every 4 minutes
    const checker = setInterval(refresh, 240_000);

    return () => {
      clearInterval(checker);
    };
  }, [authState.refresh_token]);

  useEffect(() => {
    refresh();
  }, []);

  return (
    <div className="relative full_container overflow-x-hidden overflow-y-hidden">
      <Router>
        {/* A <Switch> looks through its children <Route>s and
                renders the first one that matches the current URL. */}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/chats/*" element={<Home />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<NoMatch />} />
        </Routes>
      </Router>
    </div>
  );
}

function NoMatch() {
  return (
    <>
      <h1 className="text-black text-4xl text-center mt-10">No Match Found 404.</h1>
      <br />
      <Link to={"/"} className="mx-auto">
        Return To Home
      </Link>
    </>
  );
}

export default App;
