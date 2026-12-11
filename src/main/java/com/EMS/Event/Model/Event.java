package com.EMS.Event.Model;

import jakarta.persistence.*;

import lombok.Getter;

import lombok.Setter;

import org.jetbrains.annotations.NotNull;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.time.LocalTime;
import java.util.Date;

import java.util.HashSet;

import java.util.Set;

@Setter
@Getter
@Entity
@Table(name = "event")
public class Event {

    // Getters and Setters
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long eventId;
    @NotNull

    private String eventName;

    private Date eventDate;

    private LocalTime eventTime;

    private String location;

    private String description;

    @JsonIgnore
    @ManyToMany
    @JoinTable(
            name = "user_events",
            joinColumns = @JoinColumn(name = "event_id"),
            inverseJoinColumns = @JoinColumn(name = "user_id")
    )

    private Set<User> registeredUsers = new HashSet<>();


}

