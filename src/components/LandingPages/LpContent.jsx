import React, { useEffect, useState } from "react";
import { Editor } from "@tinymce/tinymce-react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Link, useParams } from "react-router-dom";
import {
  deleteLpContent,
  fetchLpContentByLpGuid,
  updateLpContent,
} from "../../services/lpContentServices";
import {
  fetchAllLandingPages,
  fetchLandingPageById,
  updateLandingPage,
} from "../../services/lpMasterServices";
import { getTinyMceInit } from "../../utils/tinymceConfig";
import { handleErrors } from "../../utils/errorHandler";
import { confirmDelete } from "../Common/OtherElements/confirmDeleteClone";
import { Loading } from "../Common/OtherElements/Loading";
import { LandingPageSectionTabs } from "./LandingPageSectionTabs";

const initialFormState = { content: "" };

const getPlainText = (content = "") =>
  content
    .replace(/&nbsp;/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export const LpContent = () => {
  const { lpGuid } = useParams();
  const [landingPage, setLandingPage] = useState(null);
  const [contentHeading, setContentHeading] = useState("");
  const [contentSubtitle, setContentSubtitle] = useState("");
  const [contentEntry, setContentEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState(initialFormState);
  const [isSaving, setIsSaving] = useState(false);

  const loadContent = async () => {
    setLoading(true);
    setLandingPage(null);
    try {
      const landingPages = await fetchAllLandingPages();
      const landingPageSummary = (landingPages || []).find(
        (page) => page.lpGuid === lpGuid
      );
      if (!landingPageSummary) {
        throw new Error("Landing page not found");
      }

      const [pageDetails, result] = await Promise.all([
        fetchLandingPageById(landingPageSummary.id),
        fetchLpContentByLpGuid(lpGuid),
      ]);
      const entry = Array.isArray(result) ? result[0] || null : result || null;
      setLandingPage(pageDetails);
      setContentHeading(pageDetails.contentHeading || "");
      setContentSubtitle(pageDetails.contentSubtitle || "");
      setContentEntry(entry);
      setFormData({
        content:
          typeof result === "string"
            ? result
            : entry?.content || "",
      });
    } catch (error) {
      handleErrors(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lpGuid]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSaving) return;
    if (!landingPage) {
      toast.error("Landing page details have not finished loading");
      return;
    }
    const content = getPlainText(formData.content) ? formData.content : "";
    setIsSaving(true);
    try {
      const landingPagePayload = new FormData();
      landingPagePayload.append("Id", landingPage.id);
      landingPagePayload.append("LpTitle", landingPage.lpTitle || "");
      landingPagePayload.append("LpUrl", landingPage.lpUrl || "");
      landingPagePayload.append("BannerTag", landingPage.bannerTag || "");
      landingPagePayload.append("LpDesc", landingPage.lpDesc || "");
      landingPagePayload.append("PageTitle", landingPage.pageTitle || "");
      landingPagePayload.append("MetaKeys", landingPage.metaKeys || "");
      landingPagePayload.append("MetaDesc", landingPage.metaDesc || "");
      landingPagePayload.append("OgTitle", landingPage.ogTitle || "");
      landingPagePayload.append("OgDesc", landingPage.ogDesc || "");
      landingPagePayload.append("SchemaMarkup", landingPage.schemaMarkup || "");
      landingPagePayload.append("ContentHeading", contentHeading);
      landingPagePayload.append("ContentSubtitle", contentSubtitle);
      landingPagePayload.append(
        "ContentDescription",
        landingPage.contentDescription || ""
      );
      landingPagePayload.append("BanquetHallTitle", landingPage.banquetHallTitle || "");
      landingPagePayload.append("BanquetHallSubtitle", landingPage.banquetHallSubtitle || "");
      landingPagePayload.append("Experience", landingPage.experience || "");
      landingPagePayload.append(
        "BanquetHallDescription",
        landingPage.banquetHallDescription || ""
      );
      landingPagePayload.append("WhyChooseTitle", landingPage.whyChooseTitle || "");
      landingPagePayload.append("WhyChooseSubtitle", landingPage.whyChooseSubtitle || "");
      landingPagePayload.append(
        "WhyChooseDescription",
        landingPage.whyChooseDescription || ""
      );
      await updateLandingPage(landingPagePayload);

      await updateLpContent({ lpGuid, content });
      toast.success("Content section saved successfully!");
      await loadContent();
    } catch (error) {
      handleErrors(error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteContent = async () => {
    if (!contentEntry?.id) return;
    const confirmed = await confirmDelete("Landing Page Content");
    if (!confirmed) return;

    try {
      await deleteLpContent(contentEntry.id);
      setContentEntry(null);
      setFormData(initialFormState);
      toast.success("Landing page content deleted successfully!");
    } catch (error) {
      handleErrors(error);
    }
  };

  return (
    <>
      <div className="row">
        <div className="col-12">
          <div className="page-title-box d-sm-flex align-items-center justify-content-between">
            <h4 className="mb-sm-0">Manage Additional Content</h4>
            <div className="page-title-right">
              <ol className="breadcrumb m-0">
                <li className="breadcrumb-item">
                  <Link to="/">
                    <i className="ri-home-2-fill"></i>
                  </Link>
                </li>
                <li className="breadcrumb-item">
                  <Link to="/landing-pages">Manage Landing Pages</Link>
                </li>
                <li className="breadcrumb-item">Additional Content</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      <LandingPageSectionTabs lpGuid={lpGuid} pageId={landingPage?.id} activeSection="content" />

      <div className="card mt-xxl-n5 p-3">
        <div className="card-header-wrapper p-1">
          <h5 className="blogs-heading">Additional Content</h5>
        </div>
        <div className="lp-section-order-note" role="note">
          <i className="ri-sticky-note-line" aria-hidden="true" />
          <span>This section appears before the FAQs section on the landing page.</span>
        </div>
        {loading ? (
          <Loading />
        ) : !landingPage ? (
          <div className="alert alert-danger mt-3">
            Landing page details could not be loaded.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-3">
            <div className="row">
              <div className="mb-3 col-lg-6">
                <label className="form-label">Content Title</label>
                <input
                  type="text"
                  value={contentHeading}
                  onChange={(event) => setContentHeading(event.target.value)}
                  className="form-control"
                  placeholder="Enter Content Title"
                />
              </div>
              <div className="mb-3 col-lg-6">
                <label className="form-label">Content Subtitle</label>
                <input
                  type="text"
                  value={contentSubtitle}
                  onChange={(event) => setContentSubtitle(event.target.value)}
                  className="form-control"
                  placeholder="Enter Content Subtitle"
                />
              </div>
            </div>
            <div className="mb-3">
              <label className="form-label">
                Content Description
              </label>
              <Editor
                tinymceScriptSrc="/tinymce/tinymce.min.js"
                value={formData.content}
                init={getTinyMceInit({ height: 400 })}
                onEditorChange={(content) =>
                  setFormData((previous) => ({ ...previous, content }))
                }
              />
            </div>
            <button type="submit" className="btn btn-secondary" disabled={isSaving}>
              {isSaving ? "Saving" : "Save Additional Content"}
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary ms-1"
              disabled={isSaving}
              onClick={() => setFormData(initialFormState)}
            >
              Clear Description
            </button>
            {contentEntry?.id && (
              <button
                type="button"
                className="btn btn-danger ms-1"
                disabled={isSaving}
                onClick={handleDeleteContent}
              >
                Delete Content
              </button>
            )}
          </form>
        )}
      </div>
    </>
  );
};
