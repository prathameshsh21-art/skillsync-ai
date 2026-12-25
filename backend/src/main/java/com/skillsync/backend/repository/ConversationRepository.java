package com.skillsync.backend.repository;

import com.skillsync.backend.entity.Conversation;
import com.skillsync.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {

    List<Conversation> findByUserOrderByUpdatedAtDesc(User user);

    Optional<Conversation> findByIdAndUser(Long id, User user);

    @Query("SELECT c FROM Conversation c LEFT JOIN FETCH c.messages WHERE c.id = :id AND c.user = :user")
    Optional<Conversation> findByIdAndUserWithMessages(@Param("id") Long id, @Param("user") User user);

    void deleteByIdAndUser(Long id, User user);
}
