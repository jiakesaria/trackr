# frozen_string_literal: true

module API
  module V1
    class MembershipsController < API::V1::APIController
      before_action :set_project
      before_action :set_membership, only: %i[update destroy]

      VALID_ROLES = %w[member viewer].freeze

      def index
        memberships = policy_scope(ProjectMembership).where(project: @project)
                                                     .includes(:user)
                                                     .order(:created_at)
        render json: memberships.map { |m| serialize(m) }
      end

      def create
        authorize ProjectMembership.new(project: @project)

        role = params.dig(:membership, :role)
        user_id = params.dig(:membership, :user_id)

        return render_error('Role must be member or viewer', :unprocessable_entity) unless VALID_ROLES.include?(role)

        target = User.find_by(id: user_id)
        return render_error('User not found', :not_found) unless target
        return render_error('Cannot add the project owner as a member', :unprocessable_entity) if target.id == @project.owner_id
        return render_error('User is already a member of this project', :unprocessable_entity) if @project.project_memberships.exists?(user: target)

        membership = @project.project_memberships.create!(user: target, role:)
        render json: serialize(membership), status: :created
      end

      def update
        authorize @membership

        role = params.dig(:membership, :role)
        return render_error('Role must be member or viewer', :unprocessable_entity) unless VALID_ROLES.include?(role)

        @membership.update!(role:)
        render json: serialize(@membership)
      end

      def destroy
        authorize @membership
        return render_error('Cannot remove the project owner', :unprocessable_entity) if @membership.user_id == @project.owner_id

        @membership.destroy!
        head :no_content
      end

      private

      def set_project
        @project = Project.find(params[:project_id])
      end

      def set_membership
        @membership = @project.project_memberships.find(params[:id])
      end

      def serialize(membership)
        {
          id: membership.id,
          role: membership.role,
          user: membership.user.as_json(only: %i[id email first_name last_name])
        }
      end

      def render_error(message, status)
        render json: { errors: [message] }, status:
      end
    end
  end
end
