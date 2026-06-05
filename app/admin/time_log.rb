# frozen_string_literal: true

ActiveAdmin.register TimeLog do
  permit_params :hours, :note, :issue_id, :user_id
end
