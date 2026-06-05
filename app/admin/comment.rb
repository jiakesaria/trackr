# frozen_string_literal: true

ActiveAdmin.register Comment, as: 'IssueComment' do
  permit_params :body, :issue_id, :user_id
end
