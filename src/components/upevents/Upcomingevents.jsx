import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaArrowRight,
  FaCalendarAlt,
  FaClock,
  FaMapMarkerAlt,
  FaTimes,
} from "react-icons/fa";
import eventsda from "../../assets/eventsda.jpeg";
import apiClient from "../../api/apiClient";
import { useAuth } from "../../auth/AuthContext";
import "./Upcomingevents.css";

const getEventDate = (eventDate) => {
  if (!eventDate) {
    return { day: "TBA", month: "DATE", label: "Date to be announced" };
  }

  const date = new Date(eventDate);
  if (Number.isNaN(date.getTime())) {
    return { day: "TBA", month: "DATE", label: "Date to be announced" };
  }

  return {
    day: date.toLocaleDateString(undefined, { day: "2-digit" }),
    month: date.toLocaleDateString(undefined, { month: "short" }).toUpperCase(),
    label: date.toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
  };
};

const formatEventTime = (eventTime) => {
  if (!eventTime) {
    return "Time to be announced";
  }

  const [hours, minutes] = eventTime.split(":").map(Number);
  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return "Time to be announced";
  }

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
};

const UpcomingEvents = () => {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    apiClient
      .get("/events-get")
      .then((response) => {
        if (isMounted) {
          setEvents(response.data);
        }
      })
      .catch(() => {
        if (isMounted) {
          setError("Events couldn't be loaded right now. Please try again later.");
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoadingEvents(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleEnroll = async () => {
    if (!user) {
      navigate("/loginmodal", { state: { from: "/upcoming" } });
      return;
    }

    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      await apiClient.post("/register", {
        eventId: selectedEvent.eventId ?? selectedEvent.id,
      });
      setSuccess("You're enrolled. We look forward to seeing you there!");
    } catch (enrollmentError) {
      if (enrollmentError.response?.status === 401) {
        navigate("/loginmodal", { state: { from: "/upcoming" } });
      } else {
        setError(
          enrollmentError.response?.data?.message ||
            "We couldn't complete your enrollment. Please try again."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const closeDetails = () => {
    setSelectedEvent(null);
    setError("");
    setSuccess("");
  };

  return (
    <main className="upcoming-page">
      <div className="upcoming-page-inner">
        <section className="upcoming-hero" aria-labelledby="upcoming-title">
          <div className="upcoming-hero-copy">
            <p className="upcoming-eyebrow">
              <span className="upcoming-eyebrow-dot" />
              Your next great memory
            </p>
            <h1 id="upcoming-title">
              Find your next
              <span> great moment.</span>
            </h1>
            <p className="upcoming-hero-description">
              Discover gatherings, meet new people, and make time for the
              experiences worth sharing.
            </p>
            <a className="upcoming-hero-link" href="#upcoming-event-list">
              Explore events <FaArrowRight aria-hidden="true" />
            </a>
          </div>

          <div className="upcoming-hero-visual">
            <div className="upcoming-hero-photo">
              <img src={eventsda} alt="" aria-hidden="true" />
            </div>
            <div className="upcoming-hero-note">
              <span className="upcoming-hero-note-icon">
                <FaCalendarAlt aria-hidden="true" />
              </span>
              <span>
                <strong>Good things are happening</strong>
                <small>Find a reason to get together</small>
              </span>
            </div>
          </div>
        </section>

        <section
          className="upcoming-events-section"
          id="upcoming-event-list"
          aria-labelledby="upcoming-events-heading"
        >
          <div className="upcoming-section-heading">
            <div>
              <p className="upcoming-section-kicker">MAKE IT A DATE</p>
              <h2 id="upcoming-events-heading">Upcoming events</h2>
              <p>Find something exciting on the calendar.</p>
            </div>
            {!loadingEvents && !error && (
              <span className="upcoming-count">
                {events.length} {events.length === 1 ? "event" : "events"}
              </span>
            )}
          </div>

          {error && !selectedEvent && (
            <p className="upcoming-message upcoming-message-error" role="alert">
              {error}
            </p>
          )}

          {loadingEvents && (
            <div className="upcoming-grid" aria-label="Loading events">
              {[1, 2, 3].map((item) => (
                <div className="upcoming-skeleton" key={item} aria-hidden="true">
                  <div className="upcoming-skeleton-image" />
                  <div className="upcoming-skeleton-content">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loadingEvents && !error && events.length === 0 && (
            <div className="upcoming-empty-state">
              <span className="upcoming-empty-icon">
                <FaCalendarAlt aria-hidden="true" />
              </span>
              <h3>No events on the calendar just yet</h3>
              <p>Check back soon for new ways to connect and celebrate.</p>
            </div>
          )}

          {!loadingEvents && events.length > 0 && (
            <div className="upcoming-grid">
              {events.map((event) => {
                const eventDate = getEventDate(event.eventDate);

                return (
                  <article
                    key={event.eventId ?? event.id}
                    className="upcoming-card"
                  >
                    <div className="upcoming-card-image">
                      <img src={eventsda} alt="" aria-hidden="true" />
                      <span className="upcoming-date-badge">
                        <strong>{eventDate.day}</strong>
                        <span>{eventDate.month}</span>
                      </span>
                      <span className="upcoming-card-category">
                        Coming up
                      </span>
                    </div>
                    <div className="upcoming-card-content">
                      <h3>{event.eventName}</h3>
                      <div className="upcoming-card-meta">
                        <span>
                          <FaCalendarAlt aria-hidden="true" />
                          {eventDate.label}
                        </span>
                        <span>
                          <FaClock aria-hidden="true" />
                          {formatEventTime(event.eventTime)}
                        </span>
                        <span>
                          <FaMapMarkerAlt aria-hidden="true" />
                          {event.location || "Location to be announced"}
                        </span>
                      </div>
                      <p className="upcoming-card-description">
                        {event.description ||
                          "Join us for a memorable experience with the community."}
                      </p>
                      <button
                        className="upcoming-card-button"
                        type="button"
                        onClick={() => setSelectedEvent(event)}
                      >
                        View event details <FaArrowRight aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {selectedEvent && (
        <div
          className="upcoming-modal-backdrop"
          role="presentation"
          onClick={closeDetails}
        >
          <section
            className="upcoming-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-details-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="upcoming-modal-image">
              <img src={eventsda} alt="" aria-hidden="true" />
              <button
                className="upcoming-modal-close-icon"
                type="button"
                onClick={closeDetails}
                aria-label="Close event details"
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
            <div className="upcoming-modal-body">
              <p className="upcoming-modal-kicker">EVENT DETAILS</p>
              <h2 id="event-details-title">{selectedEvent.eventName}</h2>
              <div className="upcoming-modal-meta">
                <p>
                  <FaCalendarAlt aria-hidden="true" />
                  <span>
                    <small>DATE & TIME</small>
                    <strong>
                      {getEventDate(selectedEvent.eventDate).label} ·{" "}
                      {formatEventTime(selectedEvent.eventTime)}
                    </strong>
                  </span>
                </p>
                <p>
                  <FaMapMarkerAlt aria-hidden="true" />
                  <span>
                    <small>LOCATION</small>
                    <strong>
                      {selectedEvent.location || "To be announced"}
                    </strong>
                  </span>
                </p>
              </div>
              <p className="upcoming-modal-description">
                {selectedEvent.description || "More event details coming soon."}
              </p>
              {success && (
                <p className="upcoming-feedback upcoming-feedback-success" role="status">
                  {success}
                </p>
              )}
              {error && (
                <p className="upcoming-feedback upcoming-feedback-error" role="alert">
                  {error}
                </p>
              )}
              <div className="upcoming-modal-actions">
                {!success && (
                  <button
                    className="upcoming-enroll-button"
                    type="button"
                    onClick={handleEnroll}
                    disabled={loading || submitting}
                  >
                    {loading
                      ? "Checking session..."
                      : submitting
                        ? "Enrolling..."
                        : user
                          ? "Enroll now"
                          : "Sign in to enroll"}
                    {!loading && !submitting && (
                      <FaArrowRight aria-hidden="true" />
                    )}
                  </button>
                )}
                <button
                  className="upcoming-close-button"
                  type="button"
                  onClick={closeDetails}
                >
                  Close
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};

export default UpcomingEvents;
