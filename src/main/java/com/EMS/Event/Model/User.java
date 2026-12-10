package com.EMS.Event.Model;
import jakarta.persistence.*;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.util.HashSet;
import java.util.Set;


@Setter
@Getter
@Entity
@Table(name = "users")
public class User {
    // Getters and Setters
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String firstname;
    private String lastname;
    private String email;

    @JsonIgnore
    private String password;

    @JsonIgnore
    @ManyToMany(mappedBy = "registeredUsers", fetch = FetchType.EAGER)
    private Set<Event> events = new HashSet<>();

}


