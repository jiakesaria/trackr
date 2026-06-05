# frozen_string_literal: true

ActiveAdmin.register ProjectMembership do
  permit_params :project_id, :user_id, :role
end
