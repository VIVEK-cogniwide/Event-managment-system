package com.EMS.Event;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;
import jakarta.servlet.http.Cookie;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class EventApplicationTests {
	@Autowired
	private MockMvc mockMvc;

	@Test
	void contextLoads() {
	}

	@Test
	void eventBrowsingRemainsPublic() throws Exception {
		mockMvc.perform(get("/events-get"))
				.andExpect(status().isOk());
	}

	@Test
	@Transactional
	void eventCreationPersistsEventTime() throws Exception {
		mockMvc.perform(post("/events-register")
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"eventName":"Test event","eventDate":"2027-01-19T00:00:00.000Z","eventTime":"18:45:00","location":"Main Hall","description":"An evening meetup"}
								"""))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.eventTime").value("18:45:00"));
	}

	@Test
	void eventEnrollmentRequiresAuthentication() throws Exception {
		mockMvc.perform(post("/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"eventId\":1}"))
				.andExpect(status().isUnauthorized());
	}

	@Test
	void loginRefreshesTokensAndOnlyAuthenticatedUsersCanEnroll() throws Exception {
		String email = "integration-" + UUID.randomUUID() + "@example.com";
		mockMvc.perform(post("/auth/register")
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"firstname":"Test","lastname":"User","email":"%s","password":"safe-passphrase-9"}
								""".formatted(email)))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.password").doesNotExist());

		MvcResult login = mockMvc.perform(post("/auth/login")
						.contentType(MediaType.APPLICATION_JSON)
						.content("""
								{"email":"%s","password":"safe-passphrase-9"}
								""".formatted(email)))
				.andExpect(status().isOk())
				.andReturn();
		String accessToken = com.jayway.jsonpath.JsonPath.read(
				login.getResponse().getContentAsString(), "$.accessToken");
		Cookie refreshCookie = login.getResponse().getCookie("ems_refresh");
		org.junit.jupiter.api.Assertions.assertNotNull(refreshCookie);
		org.junit.jupiter.api.Assertions.assertTrue(refreshCookie.isHttpOnly());

		mockMvc.perform(post("/register")
						.header("Authorization", "Bearer " + accessToken)
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"eventId\":1}"))
				.andExpect(status().isNotFound());

		MvcResult refresh = mockMvc.perform(post("/auth/refresh").cookie(refreshCookie))
				.andExpect(status().isOk())
				.andReturn();
		Cookie rotatedCookie = refresh.getResponse().getCookie("ems_refresh");
		org.junit.jupiter.api.Assertions.assertNotNull(rotatedCookie);
		org.junit.jupiter.api.Assertions.assertNotEquals(refreshCookie.getValue(), rotatedCookie.getValue());
		mockMvc.perform(post("/auth/refresh").cookie(refreshCookie))
				.andExpect(status().isUnauthorized());
	}
}
