-- One-time: remove transcript chat ledger before summary tables (existing DBs)
DROP TABLE IF EXISTS video_transcript_chat_exchanges CASCADE;
DROP TABLE IF EXISTS video_transcript_chat_requests CASCADE;
DROP TABLE IF EXISTS video_transcript_chat_responses CASCADE;
