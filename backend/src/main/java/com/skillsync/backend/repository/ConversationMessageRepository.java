package com.skillsync.backend.repository;

import com.skillsync.backend.entity.Conversation;
import com.skillsync.backend.entity.ConversationMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ConversationMessageRepository extends JpaRepository<ConversationMessage, Long> {

    List<ConversationMessage> findByConversationOrderBySequenceNumberAsc(Conversation conversation);

    @Query("SELECT m FROM ConversationMessage m WHERE m.conversation = :conversation ORDER BY m.sequenceNumber DESC")
    List<ConversationMessage> findRecentMessages(@Param("conversation") Conversation conversation);

    @Query("SELECT COUNT(m) FROM ConversationMessage m WHERE m.conversation = :conversation")
    Integer countByConversation(@Param("conversation") Conversation conversation);
}
