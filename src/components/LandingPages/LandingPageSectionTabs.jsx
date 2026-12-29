import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchAllLandingPages } from "../../services/lpMasterServices";
import { handleErrors } from "../../utils/errorHandler";

const sections = [
  { label: "Banners", path: "banners", icon: "ri-image-2-line" },
  { label: "Gallery", path: "gallery", icon: "ri-image-line" },
  { label: "FAQs", path: "faqs", icon: "ri-question-line" },
  { label: "Content", path: "content", icon: "ri-file-text-line" },
  { label: "Testimonials", path: "testimonials", icon: "ri-chat-quote-line" },
  { label: "Banquet Spaces", path: "banquet-space-details", icon: "ri-layout-grid-line" },
];

export const LandingPageSectionTabs = ({
  lpGuid,
  pageId,
  activeSection = "details",
}) => {
  const navigate = useNavigate();
  const [resolvedPageId, setResolvedPageId] = useState(pageId || "");

  useEffect(() => {
    let isCurrent = true;
    setResolvedPageId(pageId || "");

    if (pageId || !lpGuid) {
      return () => {
        isCurrent = false;
      };
    }

    const resolvePageId = async () => {
      try {
        const pages = await fetchAllLandingPages();
        const page = (pages || []).find(
          (item) => item.lpGuid?.toLowerCase() === lpGuid.toLowerCase()
        );
        if (!page) {
          throw new Error("Landing page not found");
        }
        if (isCurrent) {
          setResolvedPageId(page.id);
        }
      } catch (error) {
        if (isCurrent) {
          handleErrors(error);
        }
      }
    };

    resolvePageId();
    return () => {
      isCurrent = false;
    };
  }, [lpGuid, pageId]);

  const landingPageDetailsPath = resolvedPageId
    ? `/landing-pages/update/${resolvedPageId}`
    : "";

  return (
    <nav className="lp-section-tabs mb-4" aria-label="Landing page sections">
      <div className="lp-section-tabs-toolbar">
        <div className="nav nav-tabs lp-section-tabs-links">
          {activeSection === "details" ? (
            <span className="nav-link lp-section-tab active" aria-current="page">
              <i className="ri-file-list-3-line me-1" aria-hidden="true" />
              {pageId ? "Landing Page Details" : "Add Landing Page"}
            </span>
          ) : landingPageDetailsPath ? (
            <Link
              className="nav-link lp-section-tab"
              to={landingPageDetailsPath}
            >
              <i className="ri-file-list-3-line me-1" aria-hidden="true" />
              Landing Page Details
            </Link>
          ) : (
            <span className="nav-link lp-section-tab disabled" aria-disabled="true">
              <i className="ri-file-list-3-line me-1" aria-hidden="true" />
              Landing Page Details
            </span>
          )}
          {sections.map((section) => (
            activeSection === section.path ? (
              <span className="nav-link lp-section-tab active" aria-current="page" key={section.path}>
                <i className={`${section.icon} me-1`} aria-hidden="true" />
                {section.label}
              </span>
            ) : lpGuid ? (
              <Link
                className="nav-link lp-section-tab"
                to={`/landing-pages/${lpGuid}/${section.path}`}
                key={section.path}
              >
                <i className={`${section.icon} me-1`} aria-hidden="true" />
                {section.label}
              </Link>
            ) : (
              <span
                className="nav-link lp-section-tab disabled"
                aria-disabled="true"
                title="Save the landing page first to manage this section."
                key={section.path}
              >
                <i className={`${section.icon} me-1`} aria-hidden="true" />
                {section.label}
              </span>
            )
          ))}
        </div>
        {activeSection === "details" ? (
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary lp-section-tab-back"
            onClick={() => navigate(-1)}
            title="Return to the previous page"
          >
            <i className="ri-arrow-left-line me-1" aria-hidden="true" />
            Back
          </button>
        ) : landingPageDetailsPath ? (
          <Link
            className="btn btn-sm btn-outline-secondary lp-section-tab-back"
            to={landingPageDetailsPath}
          >
            <i className="ri-arrow-left-line me-1" aria-hidden="true" />
            Back to Landing Page Details
          </Link>
        ) : (
          <span
            className="btn btn-sm btn-outline-secondary lp-section-tab-back disabled"
            aria-disabled="true"
          >
            <i className="ri-arrow-left-line me-1" aria-hidden="true" />
            Back to Landing Page Details
          </span>
        )}
      </div>
    </nav>
  );
};
