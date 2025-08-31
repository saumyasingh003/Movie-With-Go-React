
  import { BrowserRouter, Route, Routes } from "react-router-dom";
  import Home from "./components/Home";
  import Create from "./components/create";
  import Update from "./components/Update";
  import { Toaster } from "react-hot-toast";



const App = () => {
  return (
    <BrowserRouter>
      <Toaster position="top-center" reverseOrder={false} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create" element={<Create />} />
        <Route path="/update/:id" element={<Update />} />
      </Routes>
    </BrowserRouter>
  );
};

  export default App;
