# frozen_string_literal: true

class TimeLog < ApplicationRecord
  belongs_to :issue
  belongs_to :user

  validates :hours, presence: true, numericality: { greater_than: 0 }
end
