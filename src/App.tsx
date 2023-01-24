import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import SignUp from "./pages/SignUp";
import Login from "./pages/Login";

function App() {
    return (
        <div className="full_container overflow-x-hidden overflow-y-auto">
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
