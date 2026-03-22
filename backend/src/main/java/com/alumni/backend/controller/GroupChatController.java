package com.alumni.backend.controller;

import com.alumni.backend.model.GroupChat;
import com.alumni.backend.model.GroupMessage;
import com.alumni.backend.repository.GroupChatRepository;
import com.alumni.backend.repository.GroupMessageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/groups")
@RequiredArgsConstructor
public class GroupChatController {

    private final GroupChatRepository groupChatRepository;
    private final GroupMessageRepository groupMessageRepository;

    /* ── Create group ── */
    @PostMapping
    public GroupChat createGroup(@RequestBody GroupChat group) {
        return groupChatRepository.save(group);
    }

    /* ── Get all groups created by a faculty ── */
    @GetMapping("/faculty/{facultyId}")
    public List<GroupChat> getGroupsByFaculty(@PathVariable Long facultyId) {
        return groupChatRepository.findByCreatedByFacultyId(facultyId);
    }

    /* ── Get all groups (for members who are not the creator) ── */
    @GetMapping
    public List<GroupChat> getAllGroups() {
        return groupChatRepository.findAll();
    }

    /* ── Send message to group ── */
    @PostMapping("/{groupId}/messages")
    public GroupMessage sendMessage(@PathVariable Long groupId, @RequestBody GroupMessage msg) {
        msg.setGroupId(groupId);
        return groupMessageRepository.save(msg);
    }

    /* ── Get messages for a group ── */
    @GetMapping("/{groupId}/messages")
    public List<GroupMessage> getMessages(@PathVariable Long groupId) {
        return groupMessageRepository.findByGroupIdOrderBySentAtAsc(groupId);
    }

    /* ── Delete (unsend) a group message ── */
    @DeleteMapping("/messages/{msgId}")
    public void deleteMessage(@PathVariable Long msgId) {
        groupMessageRepository.deleteById(msgId);
    }
}
