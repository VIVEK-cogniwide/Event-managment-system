import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import eventsda from "../../assets/eventsda.jpeg";
import underline from "../../assets/underline.jpeg";
import { IoLocation } from "react-icons/io5";
import { BsFillCalendar2DateFill } from "react-icons/bs";
import apiClient from "../../api/apiClient";
import { useAuth } from "../../auth/AuthContext";
import "../upevents/Upcomingevents.css";

const UpcomingEvents = () => {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    apiClient
      .get("/events-get")
      .then((response) => setEvents(response.data))
      .catch(() => setError("Events couldn't be loaded right now. Please try again later."));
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
        setError(enrollmentError.response?.data?.message || "We couldn't complete your enrollment. Please try again.");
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
    <main className="upcoming-container">
      <h2 className="header">
        <b>Upcoming Events</b>
        <br />
        <img src={underline} alt="" />
      </h2>
      {error && !selectedEvent && <p className="events-message events-error" role="alert">{error}</p>}
      {!events.length && !error && <p className="events-message">Loading events...</p>}
      <div id="upcoming-events">
        {events.map((event) => (
          <div key={event.eventId ?? event.id} className="event-card">
            <article className="card-code">
              <div className="card-int">
                <span className="card__span">
                  <BsFillCalendar2DateFill aria-hidden="true" />
                  {event.eventDate ? new Date(event.eventDate).toLocaleDateString() : "Date to be announced"}
                </span>
                <div className="img">
                  <img src={eventsda} alt="" />
                </div>
                <div className="card-data">
                  <h3 className="title-card">{event.eventName}</h3>
                  <p><IoLocation aria-hidden="true" /><i>{event.location}</i></p>
                  <button className="button-card" type="button" onClick={() => setSelectedEvent(event)}>
                    Show details
                  </button>
                </div>
              </div>
            </article>
          </div>
        ))}
      </div>

      {selectedEvent && (
        <div className="event-details-modal" role="presentation" onClick={closeDetails}>
          <section
            className="modal-content"
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-details-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="event-details-title">{selectedEvent.eventName}</h2>
            <p><b>Date:</b> {selectedEvent.eventDate ? new Date(selectedEvent.eventDate).toLocaleDateString() : "To be announced"}</p>
            <p><b>Location:</b> {selectedEvent.location}</p>
            <p><b>Description:</b> {selectedEvent.description}</p>
            {success && <p className="events-success" role="status">{success}</p>}
            {error && <p className="events-error" role="alert">{error}</p>}
            {!success && (
              <button type="button" onClick={handleEnroll} disabled={loading || submitting}>
                {loading ? "Checking session..." : submitting ? "Enrolling..." : user ? "Enroll now" : "Sign in to enroll"}
              </button>
            )}
            <button type="button" className="modal-close" onClick={closeDetails}>Close</button>
          </section>
        </div>
      )}
    </main>
  );
};

export default UpcomingEvents;
