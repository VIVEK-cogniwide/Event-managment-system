import { useState } from "react";
import axios from "axios";
import {
  FaArrowRight,
  FaCalendarAlt,
  FaCheckCircle,
  FaClock,
  FaMapMarkerAlt,
} from "react-icons/fa";
import apiBaseUrl from "../../api/apiBaseUrl";
import eventIllustration from "../../assets/undraw_events_re_98ue.svg";
import "./Event.css";

const initialEventData = {
  eventName: "",
  description: "",
  eventDate: "",
  eventTime: "",
  location: "",
};

const Event = () => {
  const [eventData, setEventData] = useState(initialEventData);
  const [submitState, setSubmitState] = useState({
    status: "idle",
    message: "",
  });

  const handleChange = ({ target: { name, value } }) => {
    setEventData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitState({ status: "submitting", message: "" });

    try {
      await axios.post(`${apiBaseUrl}/events-register`, eventData);
      setEventData(initialEventData);
      setSubmitState({
        status: "success",
        message: "Your event has been created successfully.",
      });
    } catch (error) {
      console.error("Error creating event:", error);
      setSubmitState({
        status: "error",
        message: "We couldn't create your event. Please try again.",
      });
    }
  };

  return (
    <main className="event-page">
      <div className="event-layout">
        <section className="event-intro" aria-labelledby="event-page-title">
          <p className="event-eyebrow">
            <span className="event-eyebrow-dot" />
            Make something memorable
          </p>
          <h1 id="event-page-title">
            Bring people
            <span> together.</span>
          </h1>
          <p className="event-intro-copy">
            Every great gathering starts with an idea. Add the details and
            invite your community to be part of it.
          </p>
          <div className="event-illustration-wrap">
            <img
              className="event-illustration"
              src={eventIllustration}
              alt=""
              aria-hidden="true"
            />
            <div className="event-illustration-note">
              <span className="event-note-icon">
                <FaCheckCircle aria-hidden="true" />
              </span>
              <span>
                <strong>Your next great event</strong>
                <small>Starts with a few details</small>
              </span>
            </div>
          </div>
        </section>

        <section className="event-form-card" aria-labelledby="event-form-title">
          <div className="event-form-heading">
            <div>
              <p className="event-form-kicker">CREATE AN EVENT</p>
              <h2 id="event-form-title">Event details</h2>
              <p>Tell everyone what you’re planning.</p>
            </div>
            <span className="event-form-step">01 / 01</span>
          </div>

          <form className="event-form" onSubmit={handleSubmit}>
            <div className="event-field">
              <label htmlFor="event-name">
                Event name <span aria-hidden="true">*</span>
              </label>
              <input
                className="event-input"
                id="event-name"
                type="text"
                name="eventName"
                placeholder="e.g. Summer rooftop social"
                value={eventData.eventName}
                onChange={handleChange}
                maxLength={100}
                autoComplete="off"
                required
              />
            </div>

            <div className="event-field">
              <label htmlFor="event-description">Description</label>
              <textarea
                className="event-input event-textarea"
                id="event-description"
                name="description"
                placeholder="What should guests know about your event?"
                value={eventData.description}
                onChange={handleChange}
                rows={4}
                maxLength={600}
              />
              <span className="event-character-count">
                {eventData.description.length}/600
              </span>
            </div>

            <div className="event-field-row">
              <div className="event-field">
                <label htmlFor="event-date">
                  Date <span aria-hidden="true">*</span>
                </label>
                <div className="event-input-with-icon">
                  <FaCalendarAlt aria-hidden="true" />
                  <input
                    className="event-input"
                    id="event-date"
                    type="date"
                    name="eventDate"
                    value={eventData.eventDate}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="event-field">
                <label htmlFor="event-time">
                  Time <span aria-hidden="true">*</span>
                </label>
                <div className="event-input-with-icon">
                  <FaClock aria-hidden="true" />
                  <input
                    className="event-input"
                    id="event-time"
                    type="time"
                    name="eventTime"
                    value={eventData.eventTime}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="event-field">
              <label htmlFor="event-location">
                Location <span aria-hidden="true">*</span>
              </label>
              <div className="event-input-with-icon">
                <FaMapMarkerAlt aria-hidden="true" />
                <input
                  className="event-input"
                  id="event-location"
                  type="text"
                  name="location"
                  placeholder="City or venue"
                  value={eventData.location}
                  onChange={handleChange}
                  autoComplete="off"
                  required
                />
              </div>
            </div>

            {submitState.message && (
              <p
                className={`event-feedback event-feedback-${submitState.status}`}
                role={submitState.status === "error" ? "alert" : "status"}
              >
                {submitState.message}
              </p>
            )}

            <button
              className="event-submit"
              type="submit"
              disabled={submitState.status === "submitting"}
            >
              {submitState.status === "submitting"
                ? "Creating event..."
                : "Create event"}
              {submitState.status !== "submitting" && (
                <FaArrowRight aria-hidden="true" />
              )}
            </button>
            <p className="event-form-footnote">
              Fields marked <span aria-hidden="true">*</span> are required.
            </p>
          </form>
        </section>
      </div>
    </main>
  );
};

export default Event;
