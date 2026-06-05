# frozen_string_literal: true

class PagesController < ActionController::Base
  layout 'application'

  def index
    render layout: 'application'
  end
end
