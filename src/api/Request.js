import axios from "axios";
import apiBaseUrl from "./apiBaseUrl";

const Request = axios.create({
    baseURL: `${apiBaseUrl}/events`,
});
export default Request;
