# frozen_string_literal: true

class Issue < ApplicationRecord
  STATUSES = %w[open in_progress closed].freeze
  PRIORITIES = %w[low medium high critical].freeze

  belongs_to :project
  belongs_to :assignee, class_name: 'User', optional: true
  has_many :comments, dependent: :destroy
  has_many :time_logs, dependent: :destroy

  validates :title, presence: true
  validates :status, inclusion: { in: STATUSES }
  validates :priority, inclusion: { in: PRIORITIES }
end
