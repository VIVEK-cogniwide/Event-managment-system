package com.EMS.Event.Service;
import com.EMS.Event.Model.User;
import com.EMS.Event.Model.Event;
import com.EMS.Event.Repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    public User getUserById(Long id) {
        return userRepository.findById(id).orElse(null);
    }

    public Set<Event> getEventsForUser(Long userId) {
        User user = getUserById(userId);
        return user != null ? user.getEvents() : null;
    }
}