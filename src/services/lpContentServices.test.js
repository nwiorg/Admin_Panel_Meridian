import axiosInstance from "../Interceptors/axiosInstance.jsx";
import { fetchLpContentByLpGuid } from "./lpContentServices";

jest.mock("../Interceptors/axiosInstance.jsx", () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

describe("fetchLpContentByLpGuid", () => {
  it("returns null when the landing page has no content yet", async () => {
    axiosInstance.get.mockRejectedValue({
      response: {
        status: 404,
        data: { message: "Content does not exist" },
      },
    });

    await expect(fetchLpContentByLpGuid("page-guid")).resolves.toBeNull();
  });

  it("rethrows other API errors", async () => {
    const error = {
      response: { status: 404, data: { message: "Endpoint not found" } },
    };
    axiosInstance.get.mockRejectedValue(error);

    await expect(fetchLpContentByLpGuid("page-guid")).rejects.toBe(error);
  });
});
