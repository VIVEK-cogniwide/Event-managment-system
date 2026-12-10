jest.mock("axios", () => jest.requireActual("axios/dist/node/axios.cjs"));

import axios from "axios";
import apiClient from "./apiClient";
import { ACCESS_TOKEN_KEY, AUTH_USER_KEY } from "./authStorage";

describe("apiClient access-token refresh", () => {
  let originalAdapter;

  beforeEach(() => {
    sessionStorage.clear();
    originalAdapter = apiClient.defaults.adapter;
  });

  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter;
    sessionStorage.clear();
    jest.restoreAllMocks();
  });

  test("rotates the session after a 401 and retries with the new access token", async () => {
    jest.spyOn(axios, "post").mockResolvedValue({
      data: {
        accessToken: "fresh-access-token",
        user: { id: 7, email: "person@example.com" },
      },
    });

    let requestCount = 0;
    apiClient.defaults.adapter = jest.fn(async (config) => {
      requestCount += 1;
      if (requestCount === 1) {
        const response = { status: 401, data: {}, headers: {}, config };
        throw new axios.AxiosError("Unauthorized", "ERR_BAD_REQUEST", config, null, response);
      }
      return {
        config,
        data: { ok: true },
        headers: {},
        status: 200,
        statusText: "OK",
      };
    });

    const response = await apiClient.get("/private");

    expect(response.data.ok).toBe(true);
    expect(requestCount).toBe(2);
    expect(axios.post).toHaveBeenCalledWith(
      expect.stringMatching(/\/auth\/refresh$/),
      null,
      { withCredentials: true }
    );
    expect(apiClient.defaults.adapter.mock.calls[1][0].headers.Authorization).toBe("Bearer fresh-access-token");
    expect(sessionStorage.getItem(ACCESS_TOKEN_KEY)).toBe("fresh-access-token");
    expect(JSON.parse(sessionStorage.getItem(AUTH_USER_KEY))).toEqual({
      id: 7,
      email: "person@example.com",
    });
    expect(sessionStorage.getItem("ems.refreshToken")).toBeNull();
  });
});
